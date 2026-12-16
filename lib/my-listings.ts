// "My listings": filled in automatically, no manual updates.
//
// Sources:
//   1. The MLS® feed: any home where Adnan is the listing (or co-listing) agent shows as For sale.
//   2. Adnan's CRM (public-deals feed, no client info): firm/closed deals show as Sold,
//      listings he sold and homes where he represented the buyer, from 2026 on.
//   3. A saved copy of each of his listings (MyListing table), so a sold home keeps its photos
//      after it leaves the feed.
//   4. Homes entered in the website admin: used for photos and their own pages.
// A listing that leaves the feed without a sale in the CRM (expired, terminated) disappears on its own.

import { connection } from "next/server";
import { getPublishedListings, type Listing } from "@/lib/listings";
import { myAgentNames } from "@/lib/mls/agent";
import { mlsPool } from "@/lib/mls/pool";
import { SELECT, toListing, type MlsListing, type Row } from "@/lib/mls/queries";

const DEALS_URL =
  process.env.CRM_DEALS_URL?.trim() ||
  "https://iyoxsqagvcifklopfyfx.supabase.co/functions/v1/public-deals";

// Plain photos for past sales (no price on them), by street address.
const SOLD_PHOTOS: Record<string, string> = {
  "14612 125": "/listings/baranow-313-14612-125-st.jpg",
  "13907 136": "/listings/hudson-218-13907-136-st.jpg",
  "10530 173a": "/listings/baturyn-10530-173a-ave.jpg",
};

type Deal = {
  side: "listing" | "buyer";
  status: "active" | "conditional" | "firm" | "closed";
  address: string;
  mlsNumber: string;
  date: string | null;
};

export type MyListingCard = {
  id: string;
  href: string | null;
  status: "For sale" | "Pending" | "Sold";
  side: "listing" | "buyer";
  street: string;
  place: string;
  price: number | null;
  facts: string;
  photo: string | null;
  sortDate: string;
};

/** "313, 14612 125 st NW" and "14612-125-st" both become "14612 125" (unit numbers dropped). */
export function addressKey(value: string) {
  const text = value
    .toLowerCase()
    .replace(/northwest/g, "nw")
    .replace(/[-,#]/g, " ");
  const street = text.split(/\b(edmonton|st\.? albert|alberta|ab|can)\b/)[0] ?? text;
  const numbers = street.match(/\b\d+[a-z]?\b/g) ?? [];
  const main = numbers.length >= 3 ? numbers.slice(-2) : numbers;
  if (main.length >= 2) return main.slice(0, 2).join(" ");
  const word =
    street
      .replace(/\d+[a-z]?/g, " ")
      .trim()
      .split(/\s+/)[0] ?? "";
  return [main[0] ?? "", word].join(" ").trim();
}

const SMALL = new Set(["nw", "ne", "sw", "se"]);

/** "218 13907 136 ST NW, EDMONTON, AB, T6V 1Y5, CAN" -> { street: "218-13907 136 St NW", place: "Edmonton" } */
export function tidyAddress(value: string) {
  const parts = value
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  let street = parts[0] ?? "";
  let rest = parts.slice(1);
  if (/^\d+$/.test(street) && rest[0] && /^\d/.test(rest[0])) {
    street = `${street}-${rest[0]}`;
    rest = rest.slice(1);
  }
  street = street
    .replace(/\bNorthwest\b/i, "NW")
    .replace(/\bAvenue\b/i, "Ave")
    .replace(/\bStreet\b/i, "St")
    .replace(/\bRoad\b/i, "Rd")
    .replace(/^(\d+)\s+(\d+)\s+(\d+)/, "$1-$2 $3")
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (SMALL.has(lower)) return lower.toUpperCase();
      if (/^\d/.test(word)) return word.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
  const city = (rest[0] ?? "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  return { street, place: city };
}

async function getDeals(): Promise<Deal[]> {
  try {
    const response = await fetch(DEALS_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { deals?: Deal[] };
    return data.deals ?? [];
  } catch (error) {
    console.error("CRM deals feed failed:", error);
    return [];
  }
}

async function getMyMlsRows(
  extraAddressKeys: string[],
  crmMlsNumbers: string[],
): Promise<MlsListing[]> {
  const names = myAgentNames();
  const result = await mlsPool.query<Row>(
    `${SELECT} l WHERE EXISTS (
       SELECT 1 FROM "MlsMember" m
       WHERE lower(m."name") = ANY($1) AND l."agentKeys" LIKE '%|' || m."memberKey" || '|%'
     ) ORDER BY "listedAt" DESC NULLS LAST LIMIT 30`,
    [names],
  );
  const rows = result.rows.map(toListing);

  // Listings Adnan tracks in his CRM (matched by MLS® number).
  if (crmMlsNumbers.length > 0) {
    const found = await mlsPool.query<Row>(`${SELECT} l WHERE upper("mlsNumber") = ANY($1)`, [
      crmMlsNumbers,
    ]);
    for (const row of found.rows.map(toListing)) {
      if (!rows.some((r) => r.listingKey === row.listingKey)) rows.push(row);
    }
  }

  // Homes Adnan added in the admin that are live in the feed (covers the first day, before agent names load).
  for (const key of extraAddressKeys) {
    const [a, b] = key.split(" ");
    if (!a) continue;
    const found = await mlsPool.query<Row>(`${SELECT} l WHERE "address" ILIKE $1 LIMIT 3`, [
      `%${a}%${b ?? ""}%`,
    ]);
    for (const row of found.rows.map(toListing)) {
      if (addressKey(row.address) === key && !rows.some((r) => r.listingKey === row.listingKey)) {
        rows.push(row);
      }
    }
  }
  return rows;
}

async function getSaved(mlsNumbers: string[]) {
  if (mlsNumbers.length === 0) return new Map<string, MlsListing>();
  const result = await mlsPool.query<{ mlsNumber: string; data: string }>(
    `SELECT "mlsNumber", "data" FROM "MyListing" WHERE "mlsNumber" = ANY($1)`,
    [mlsNumbers],
  );
  const saved = new Map<string, MlsListing>();
  for (const row of result.rows) {
    try {
      saved.set(row.mlsNumber.toUpperCase(), toListing(JSON.parse(row.data) as Row));
    } catch {
      // ignore a bad copy
    }
  }
  return saved;
}

/** "Rosenthal (Edmonton)", "Edmonton" -> "Rosenthal, Edmonton" */
function placeOf(l: { community: string; city: string }) {
  const area = l.community.replace(/\s*\([^)]*\)\s*$/, "").trim();
  return [area, l.city].filter((part, i, all) => part && all.indexOf(part) === i).join(", ");
}

function factsFrom(listing: { beds: number; baths: number; sqft: number }) {
  const parts: string[] = [];
  if (listing.beds > 0) parts.push(`${listing.beds} bd`);
  if (listing.baths > 0) parts.push(`${listing.baths} ba`);
  if (listing.sqft > 0) parts.push(`${listing.sqft.toLocaleString("en-CA")} sqft`);
  return parts.join(" · ");
}

export async function getMyListings(): Promise<{
  forSale: MyListingCard[];
  sold: MyListingCard[];
}> {
  await connection();

  const [deals, admin] = await Promise.all([
    getDeals(),
    getPublishedListings().catch(() => [] as Listing[]),
  ]);
  const adminByKey = new Map(admin.map((l) => [addressKey(l.address || l.title), l]));
  const doneDeals = deals.filter((d) => d.status === "firm" || d.status === "closed");
  const doneKeys = new Set(doneDeals.map((d) => addressKey(d.address)));
  const doneMls = new Set(doneDeals.map((d) => d.mlsNumber).filter(Boolean));

  let live: MlsListing[] = [];
  let saved = new Map<string, MlsListing>();
  try {
    const adminActive = admin
      .filter((l) => l.status !== "sold")
      .map((l) => addressKey(l.address || l.title));
    const crmActive = deals
      .filter((d) => d.side === "listing" && (d.status === "active" || d.status === "conditional"))
      .map((d) => d.mlsNumber)
      .filter(Boolean);
    [live, saved] = await Promise.all([
      getMyMlsRows(adminActive, crmActive),
      getSaved([...doneMls]),
    ]);
  } catch (error) {
    console.error("My listings lookup failed:", error);
  }

  // For sale: live in the feed and not sold in the CRM.
  const pendingMls = new Set(
    deals.filter((d) => d.side === "listing" && d.status === "conditional").map((d) => d.mlsNumber),
  );
  const forSale: MyListingCard[] = live
    .filter((l) => !doneMls.has(l.mlsNumber.toUpperCase()) && !doneKeys.has(addressKey(l.address)))
    .map((l) => ({
      id: `mls-${l.listingKey}`,
      href: `/homes/${l.listingKey}`,
      status: pendingMls.has(l.mlsNumber.toUpperCase()) ? "Pending" : "For sale",
      side: "listing",
      street: tidyAddress(l.address).street,
      place: placeOf(l),
      price: l.price || null,
      facts: factsFrom(l),
      photo: l.photos[0] ?? null,
      sortDate: l.listedAt ? new Date(l.listedAt).toISOString() : "",
    }));

  // Sold: firm or closed in the CRM.
  const sold: MyListingCard[] = doneDeals.map((deal, index) => {
    const key = addressKey(deal.address);
    const copy =
      (deal.mlsNumber && saved.get(deal.mlsNumber)) ||
      live.find((l) => addressKey(l.address) === key);
    const page = adminByKey.get(key);
    const tidy = tidyAddress(deal.address);
    const photo =
      SOLD_PHOTOS[key] ??
      copy?.photos[0] ??
      (page && !/\.png$/i.test(page.imageUrl) ? page.imageUrl : null);
    return {
      id: `sold-${deal.mlsNumber || index}`,
      href: page ? `/listings/${page.slug}` : null,
      status: "Sold",
      side: deal.side,
      street: copy ? tidyAddress(copy.address).street : tidy.street,
      place: copy ? placeOf(copy) : tidy.place,
      price: null,
      facts: copy ? factsFrom(copy) : page ? factsFrom(page) : "",
      photo,
      sortDate: deal.date ?? "",
    };
  });

  forSale.sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  sold.sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  return { forSale, sold };
}
