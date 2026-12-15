import { mlsPool } from "@/lib/mls/pool";
import { getSyncState, runSync } from "@/lib/mls/sync";

// Imports MLS® listings from the CREA DDF® feed in short, resumable steps.
// Safe to call publicly: it does at most one step every few minutes and returns no listing data.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("status") === "1") {
    const state = await getSyncState();
    return Response.json({
      configured: state.configured,
      listings: state.listings,
      mode: state.mode,
      lastRunAt: state.lastRunAt ?? null,
      lastFullAt: state.lastFullAt ?? null,
      lastResult: state.lastResult ?? null,
      lastError: state.lastError ?? null,
      lastOfficeError: state.lastOfficeError ?? null,
      offices: await officeCounts(),
    });
  }
  const result = await runSync({ budgetMs: 45_000 });
  return Response.json(result, { status: result.ok ? 200 : 500 });
}

async function officeCounts() {
  const { rows } = await mlsPool.query<{ total: number; named: number; listingsNamed: number }>(
    `SELECT (SELECT count(*)::int FROM "MlsOffice") AS total,
            (SELECT count(*)::int FROM "MlsOffice" WHERE "name" <> '') AS named,
            (SELECT count(*)::int FROM "MlsListing" WHERE "officeName" <> '') AS "listingsNamed"`,
  );
  return rows[0];
}
