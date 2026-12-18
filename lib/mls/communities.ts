import { mlsPool } from "./pool";
import { SELECT, toListing, type Row } from "./queries";

const like = (term: string) => `${term.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;

/** Homes for sale per community or town, matched on the start of the MLS® community or city name. */
export async function communityCounts(terms: string[]) {
  const { rows } = await mlsPool.query<{ term: string; n: number }>(
    `SELECT t.term, count(m."listingKey")::int AS n
       FROM unnest($1::text[], $2::text[]) AS t(term, pattern)
       LEFT JOIN "MlsListing" m ON m."price" > 0 AND (m."community" ILIKE t.pattern OR m."city" ILIKE t.pattern)
      GROUP BY t.term`,
    [terms, terms.map(like)],
  );
  return new Map(rows.map((r) => [r.term, r.n]));
}

/** Newest homes for sale across a set of communities. */
export async function latestInCommunities(terms: string[], limit = 6) {
  const { rows } = await mlsPool.query<Row>(
    `${SELECT} WHERE "price" > 0 AND ("community" ILIKE ANY($1::text[]) OR "city" ILIKE ANY($1::text[]))
      ORDER BY "listedAt" DESC NULLS LAST, "listingKey" LIMIT ${Math.max(1, Math.min(limit, 24))}`,
    [terms.map(like)],
  );
  return rows.map(toListing);
}
