// Instant home value range for the "What's my home worth?" pop-up.
// Built from homes like yours that are for sale right now (from the MLS® feed),
// so it is a first look, not an appraisal. Adnan follows up with a full report.

import { mlsPool } from "@/lib/mls/pool";

export const HOME_TYPES = {
  house: {
    label: "House",
    match: `"structureType" ILIKE '%house%' AND "structureType" NOT ILIKE '%row%' AND "structureType" NOT ILIKE '%town%'`,
  },
  townhouse: {
    label: "Townhouse",
    match: `("structureType" ILIKE '%row%' OR "structureType" ILIKE '%town%')`,
  },
  condo: { label: "Condo / apartment", match: `"structureType" ILIKE '%apartment%'` },
  duplex: { label: "Duplex / half duplex", match: `"structureType" ILIKE '%duplex%'` },
} as const;

export type HomeType = keyof typeof HOME_TYPES;

export type ValueEstimate = {
  low: number;
  high: number;
  count: number;
  area: string;
};

const MIN_COMPS = 4;

function percentile(sorted: number[], p: number) {
  const index = (sorted.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

async function prices(where: string, values: unknown[]) {
  const result = await mlsPool.query<{ price: number }>(
    `SELECT "price" FROM "MlsListing" WHERE "price" > 0 AND ${where} LIMIT 400`,
    values,
  );
  return result.rows.map((row) => Number(row.price)).filter((p) => p > 0);
}

export async function estimateHomeValue(input: {
  neighbourhood: string;
  type: HomeType;
  beds: number;
}): Promise<ValueEstimate | null> {
  const type = HOME_TYPES[input.type];
  const area = input.neighbourhood.trim();
  if (!type || area.length < 2) return null;

  const bedsMin = Math.max(0, input.beds - 1);
  const bedsMax = input.beds + 1;
  const like = `%${area.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;

  // First: same neighbourhood (or city / postal code), same kind of home, similar bedrooms.
  let found = await prices(
    `("community" ILIKE $1 OR "city" ILIKE $1 OR "postalCode" ILIKE $1) AND ${type.match} AND "beds" BETWEEN $2 AND $3`,
    [like, bedsMin, bedsMax],
  );
  let label = area;

  // Not enough? Same neighbourhood, any bedroom count.
  if (found.length < MIN_COMPS) {
    found = await prices(
      `("community" ILIKE $1 OR "city" ILIKE $1 OR "postalCode" ILIKE $1) AND ${type.match}`,
      [like],
    );
  }
  if (found.length < MIN_COMPS) return null;

  const sorted = found.sort((a, b) => a - b);
  const median = percentile(sorted, 0.5);
  const low = Math.max(percentile(sorted, 0.3), median * 0.9);
  const high = Math.min(percentile(sorted, 0.7), median * 1.1);
  const step = median >= 500000 ? 5000 : 2500;
  label = area.replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    low: roundTo(Math.min(low, median * 0.97), step),
    high: roundTo(Math.max(high, median * 1.03), step),
    count: sorted.length,
    area: label,
  };
}
