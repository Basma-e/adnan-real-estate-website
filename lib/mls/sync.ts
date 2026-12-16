// Keeps the "MlsListing" table in step with the CREA DDF® feed.
//
// Called every few minutes (Supabase scheduler) and once a day (Vercel cron) via /api/mls/sync.
// Each call works for at most ~45 seconds, saves where it stopped, and carries on next call:
//   - full refresh once a day: reloads every listing in the area, then removes ones no longer in the feed
//   - in between: only listings changed since the last check
// A database lock makes overlapping calls skip instead of doubling up.

import type { PoolClient } from "pg";
import {
  ddfConfigured,
  ddfGet,
  fetchMemberName,
  fetchOfficeName,
  officeListingsUrl,
  propertyUrl,
} from "@/lib/mls/ddf";
import { mapProperty, type DdfProperty, type MlsRow } from "@/lib/mls/map";
import { myAgentNames } from "@/lib/mls/agent";
import { mlsPool } from "@/lib/mls/pool";

const LOCK_ID = 774_210_031;
const FULL_EVERY_MS = 20 * 60 * 60 * 1000;
const MIN_GAP_MS = 4 * 60 * 1000;

export type SyncState = {
  mode: "idle" | "full" | "update";
  nextLink?: string;
  runStartedAt?: string;
  lastFullAt?: string;
  lastUpdateAt?: string;
  lastRunAt?: string;
  lastError?: string;
  lastResult?: string;
  lastOfficeError?: string;
  lastMemberError?: string;
  listings?: number;
};

const COLUMNS: (keyof MlsRow)[] = [
  "listingKey",
  "mlsNumber",
  "status",
  "price",
  "address",
  "city",
  "province",
  "postalCode",
  "community",
  "propertyType",
  "structureType",
  "beds",
  "baths",
  "halfBaths",
  "sqft",
  "lotSize",
  "yearBuilt",
  "taxes",
  "parking",
  "latitude",
  "longitude",
  "remarks",
  "photos",
  "listingUrl",
  "agentKeys",
  "officeKey",
  "listedAt",
  "modifiedAt",
];

async function readState(client: PoolClient): Promise<SyncState> {
  const { rows } = await client.query<{ value: string }>(
    `SELECT "value" FROM "MlsSyncState" WHERE "id" = 'ddf'`,
  );
  try {
    return rows[0] ? (JSON.parse(rows[0].value) as SyncState) : { mode: "idle" };
  } catch {
    return { mode: "idle" };
  }
}

async function writeState(client: PoolClient, state: SyncState) {
  await client.query(
    `INSERT INTO "MlsSyncState" ("id", "value", "updatedAt") VALUES ('ddf', $1, now())
     ON CONFLICT ("id") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = now()`,
    [JSON.stringify(state)],
  );
}

async function upsert(client: PoolClient, rows: MlsRow[], syncedAt: Date) {
  if (rows.length === 0) return;
  const values: unknown[] = [];
  const tuples = rows.map((row) => {
    const start = values.length;
    for (const column of COLUMNS) values.push(row[column]);
    values.push(syncedAt);
    const slots = COLUMNS.map((_, i) => `$${start + i + 1}`);
    slots.push(`$${start + COLUMNS.length + 1}`);
    return `(${slots.join(", ")})`;
  });
  const columnList = [...COLUMNS, "syncedAt"].map((c) => `"${c}"`).join(", ");
  const updates = [...COLUMNS.slice(1), "syncedAt"]
    .map((c) => `"${c}" = EXCLUDED."${c}"`)
    .join(", ");
  await client.query(
    `INSERT INTO "MlsListing" (${columnList}) VALUES ${tuples.join(", ")}
     ON CONFLICT ("listingKey") DO UPDATE SET ${updates}`,
    values,
  );
}

async function fillOfficeNames(client: PoolClient, deadline: number) {
  // Brokerage names must show on every listing; look up any we have not seen yet,
  // and retry blank ones every 6 hours.
  const { rows } = await client.query<{ officeKey: string }>(
    `SELECT DISTINCT l."officeKey" FROM "MlsListing" l
     LEFT JOIN "MlsOffice" o ON o."officeKey" = l."officeKey"
     WHERE l."officeKey" <> ''
       AND (o."officeKey" IS NULL OR (o."name" = '' AND o."updatedAt" < now() - interval '6 hours'))
     LIMIT 60`,
  );
  let lastError = "";
  for (const { officeKey } of rows) {
    if (Date.now() > deadline) break;
    const { name, error } = await fetchOfficeName(officeKey);
    if (error) lastError = error;
    await client.query(
      `INSERT INTO "MlsOffice" ("officeKey", "name", "updatedAt") VALUES ($1, $2, now())
       ON CONFLICT ("officeKey") DO UPDATE SET "name" = EXCLUDED."name", "updatedAt" = now()`,
      [officeKey, name],
    );
  }
  await client.query(
    `UPDATE "MlsListing" l SET "officeName" = o."name" FROM "MlsOffice" o
     WHERE o."officeKey" = l."officeKey" AND o."name" <> '' AND l."officeName" <> o."name"`,
  );
  return lastError;
}

// Sable Realty listings with no agent recorded yet (new column, or saved by older code):
// read that brokerage's listings straight from the feed and record their agents.
async function fillSableAgents(client: PoolClient, deadline: number) {
  const { rows } = await client.query<{ officeKey: string }>(
    `SELECT DISTINCT "officeKey" FROM "MlsListing"
     WHERE "officeName" ILIKE '%sable%' AND "agentKeys" = '' AND "officeKey" <> '' LIMIT 3`,
  );
  for (const { officeKey } of rows) {
    let url: string | undefined = officeListingsUrl(officeKey);
    while (url && Date.now() < deadline) {
      const page: Awaited<ReturnType<typeof ddfGet<DdfProperty>>> = await ddfGet<DdfProperty>(url);
      for (const row of page.value.map(mapProperty)) {
        if (!row || !row.agentKeys) continue;
        await client.query(`UPDATE "MlsListing" SET "agentKeys" = $2 WHERE "listingKey" = $1`, [
          row.listingKey,
          row.agentKeys,
        ]);
      }
      url = page["@odata.nextLink"] || undefined;
    }
  }
}

// Keeps "My listings" current: agents on Sable Realty listings, their names, and saved copies.
async function myListingsStep(client: PoolClient, deadline: number) {
  try {
    await fillSableAgents(client, deadline);
    const error = await fillMemberNames(client, deadline + 5_000);
    await saveMyListings(client);
    return error;
  } catch (error) {
    return error instanceof Error ? error.message.slice(0, 200) : String(error);
  }
}

async function fillMemberNames(client: PoolClient, deadline: number) {
  // Only Sable Realty listings matter here, which keeps lookups to a handful.
  const { rows } = await client.query<{ key: string }>(
    `SELECT DISTINCT k AS key FROM (
       SELECT unnest(string_to_array(trim(both '|' from "agentKeys"), '|')) AS k
       FROM "MlsListing" WHERE "agentKeys" <> '' AND "officeName" ILIKE '%sable%'
     ) t
     LEFT JOIN "MlsMember" m ON m."memberKey" = t.k
     WHERE t.k <> '' AND (m."memberKey" IS NULL OR (m."name" = '' AND m."updatedAt" < now() - interval '6 hours'))
     LIMIT 40`,
  );
  let lastError = "";
  for (const { key } of rows) {
    if (Date.now() > deadline) break;
    const { name, error } = await fetchMemberName(key);
    if (error) lastError = error;
    await client.query(
      `INSERT INTO "MlsMember" ("memberKey", "name", "updatedAt") VALUES ($1, $2, now())
       ON CONFLICT ("memberKey") DO UPDATE SET "name" = EXCLUDED."name", "updatedAt" = now()`,
      [key, name],
    );
  }
  return lastError;
}

// Saves a copy of each of Adnan's current listings, so it can still show (as sold) after it leaves the feed.
async function saveMyListings(client: PoolClient) {
  const names = myAgentNames();
  if (names.length === 0) return;
  await client.query(
    `INSERT INTO "MyListing" ("listingKey", "mlsNumber", "data", "firstSeen", "lastSeen")
     SELECT l."listingKey", l."mlsNumber", row_to_json(l)::text, now(), now()
     FROM "MlsListing" l
     WHERE EXISTS (
       SELECT 1 FROM "MlsMember" m
       WHERE lower(m."name") = ANY($1) AND l."agentKeys" LIKE '%|' || m."memberKey" || '|%'
     )
     ON CONFLICT ("listingKey") DO UPDATE SET "mlsNumber" = EXCLUDED."mlsNumber", "data" = EXCLUDED."data", "lastSeen" = now()`,
    [names],
  );
}

export async function getSyncState(): Promise<SyncState & { configured: boolean }> {
  const client = await mlsPool.connect();
  try {
    const state = await readState(client);
    const { rows } = await client.query<{ n: string }>(
      `SELECT count(*)::text AS n FROM "MlsListing"`,
    );
    return { ...state, listings: Number(rows[0]?.n ?? 0), configured: ddfConfigured() };
  } finally {
    client.release();
  }
}

export async function runSync({ budgetMs = 45_000, force = false } = {}) {
  if (!ddfConfigured()) return { ok: false, result: "DDF_USERNAME / DDF_PASSWORD not set" };

  const started = Date.now();
  const deadline = started + budgetMs;
  const client = await mlsPool.connect();
  const { rows: lock } = await client.query<{ ok: boolean }>(
    `SELECT pg_try_advisory_lock($1) AS ok`,
    [LOCK_ID],
  );
  if (!lock[0]?.ok) {
    client.release();
    return { ok: true, result: "Another sync is already running" };
  }

  let state = await readState(client);
  try {
    if (
      !force &&
      state.lastRunAt &&
      state.mode === "idle" &&
      started - Date.parse(state.lastRunAt) < MIN_GAP_MS
    ) {
      const memberError = await myListingsStep(client, started + 20_000);
      if (memberError !== (state.lastMemberError ?? "")) {
        await writeState(client, { ...state, lastMemberError: memberError || undefined });
      }
      return { ok: true, result: "Checked recently, skipping" };
    }

    const now = new Date(started);
    const fullDue = !state.lastFullAt || started - Date.parse(state.lastFullAt) > FULL_EVERY_MS;
    if (state.mode === "idle") {
      if (fullDue) {
        state = {
          ...state,
          mode: "full",
          runStartedAt: now.toISOString(),
          nextLink: propertyUrl(),
        };
      } else {
        const since = new Date(
          Date.parse(state.lastUpdateAt ?? state.lastFullAt ?? now.toISOString()) - 10 * 60 * 1000,
        );
        state = {
          ...state,
          mode: "update",
          runStartedAt: now.toISOString(),
          nextLink: propertyUrl({ modifiedSince: since }),
        };
      }
    }

    const officeError = await fillOfficeNames(client, started + 12_000);

    let pages = 0;
    let saved = 0;
    const syncedAt = new Date(state.runStartedAt ?? now.toISOString());
    while (state.nextLink && Date.now() < deadline) {
      const page = await ddfGet<DdfProperty>(state.nextLink);
      const rows = page.value.map(mapProperty).filter((r): r is MlsRow => r !== null);
      await upsert(client, rows, syncedAt);
      saved += rows.length;
      pages += 1;
      state.nextLink = page["@odata.nextLink"] || undefined;
      await writeState(client, { ...state, lastRunAt: new Date().toISOString() });
    }

    let finished = "";
    if (!state.nextLink) {
      if (state.mode === "full") {
        // Everything still in the feed was touched during this full run; the rest has sold or expired.
        const { rowCount } = await client.query(`DELETE FROM "MlsListing" WHERE "syncedAt" < $1`, [
          syncedAt,
        ]);
        finished = `full refresh done, removed ${rowCount ?? 0} off-market`;
        state = {
          ...state,
          mode: "idle",
          lastFullAt: syncedAt.toISOString(),
          lastUpdateAt: syncedAt.toISOString(),
        };
      } else {
        finished = "update done";
        state = { ...state, mode: "idle", lastUpdateAt: syncedAt.toISOString() };
      }
      state.runStartedAt = undefined;
    }

    await fillOfficeNames(client, deadline + 5_000);
    const memberError = await myListingsStep(client, deadline + 8_000);

    const result = `${saved} listings saved from ${pages} page(s)${finished ? `; ${finished}` : "; will continue next run"}`;
    state = {
      ...state,
      lastRunAt: new Date().toISOString(),
      lastError: undefined,
      lastResult: result,
      lastOfficeError: officeError || undefined,
      lastMemberError: memberError || undefined,
    };
    await writeState(client, state);
    return { ok: true, result };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("MLS sync failed:", message);
    // A rejected query (400) will never succeed on retry: drop it so the next run builds a fresh one.
    const restart = /DDF request failed \(400\)/.test(message)
      ? { mode: "idle" as const, nextLink: undefined, runStartedAt: undefined }
      : {};
    await writeState(client, {
      ...state,
      ...restart,
      lastRunAt: new Date().toISOString(),
      lastError: message.slice(0, 500),
    });
    return { ok: false, result: message };
  } finally {
    await client.query(`SELECT pg_advisory_unlock($1)`, [LOCK_ID]).catch(() => undefined);
    client.release();
  }
}
