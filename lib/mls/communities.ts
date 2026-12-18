import { mlsPool } from "./pool";
import { SELECT, toListing, type Row } from "./queries";

const like = (term: string) => `${term.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;

/** Homes for sale per community or town, matched on the start of the MLS® community or city name. */
export type Term = { term: string; town?: boolean };

export async function communityCounts(terms: Term[]) {
  const { rows } = await mlsPool.query<{ term: string; n: number }>(
    `SELECT t.term, count(m."listingKey")::int AS n
       FROM unnest($1::text[], $2::text[], $3::bool[]) AS t(term, pattern, town)
       LEFT JOIN "MlsListing" m ON m."price" > 0
        AND (CASE WHEN t.town THEN m."city" ILIKE t.pattern ELSE m."community" ILIKE t.pattern END)
      GROUP BY t.term`,
    [terms.map((t) => t.term), terms.map((t) => like(t.term)), terms.map((t) => !!t.town)],
  );
  return new Map(rows.map((r) => [r.term, r.n]));
}

/** Newest homes for sale across a set of communities. */
export async function latestInCommunities(terms: Term[], limit = 6) {
  const places = terms.filter((t) => !t.town).map((t) => like(t.term));
  const towns = terms.filter((t) => t.town).map((t) => like(t.term));
  const { rows } = await mlsPool.query<Row>(
    `${SELECT} WHERE "price" > 0 AND ("community" ILIKE ANY($1::text[]) OR "city" ILIKE ANY($2::text[]))
      ORDER BY "listedAt" DESC NULLS LAST, "listingKey" LIMIT ${Math.max(1, Math.min(limit, 24))}`,
    [places, towns],
  );
  return rows.map(toListing);
}
