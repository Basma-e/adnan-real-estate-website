import { mlsPool } from "@/lib/mls/pool";

export type MlsListing = {
  listingKey: string;
  mlsNumber: string;
  status: string;
  price: number;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  community: string;
  propertyType: string;
  structureType: string;
  beds: number;
  baths: number;
  halfBaths: number;
  sqft: number;
  lotSize: string;
  yearBuilt: number;
  taxes: number;
  parking: string;
  latitude: number | null;
  longitude: number | null;
  remarks: string;
  photos: string[];
  listingUrl: string;
  officeName: string;
  listedAt: Date | null;
};

export type MlsFilters = {
  q?: string;
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  sort?: "newest" | "price-asc" | "price-desc";
  page?: number;
};

export const PAGE_SIZE = 24;

export type Row = Omit<MlsListing, "photos"> & { photos: string };

export function toListing(row: Row): MlsListing {
  let photos: string[] = [];
  try {
    const parsed = JSON.parse(row.photos) as unknown;
    if (Array.isArray(parsed)) photos = parsed.filter((p): p is string => typeof p === "string");
  } catch {
    photos = [];
  }
  return { ...row, photos };
}

export const SELECT = `SELECT "listingKey", "mlsNumber", "status", "price", "address", "city", "province",
  "postalCode", "community", "propertyType", "structureType", "beds", "baths", "halfBaths", "sqft",
  "lotSize", "yearBuilt", "taxes", "parking", "latitude", "longitude", "remarks", "photos",
  "listingUrl", "officeName", "listedAt" FROM "MlsListing"`;

export async function searchMls(filters: MlsFilters) {
  const where: string[] = [`"price" > 0`];
  const values: unknown[] = [];
  const add = (sql: string, value: unknown) => {
    values.push(value);
    where.push(sql.replace("?", `$${values.length}`));
  };

  if (filters.q) {
    const like = `%${filters.q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    values.push(like);
    const n = values.length;
    where.push(
      `("address" ILIKE $${n} OR "community" ILIKE $${n} OR "mlsNumber" ILIKE $${n} OR "postalCode" ILIKE $${n} OR "city" ILIKE $${n})`,
    );
  }
  if (filters.city) add(`"city" = ?`, filters.city);
  if (filters.type) add(`"propertyType" = ?`, filters.type);
  if (filters.minPrice) add(`"price" >= ?`, filters.minPrice);
  if (filters.maxPrice) add(`"price" <= ?`, filters.maxPrice);
  if (filters.beds) add(`"beds" >= ?`, filters.beds);
  if (filters.baths) add(`"baths" >= ?`, filters.baths);

  const order =
    filters.sort === "price-asc"
      ? `"price" ASC`
      : filters.sort === "price-desc"
        ? `"price" DESC`
        : `"listedAt" DESC NULLS LAST`;
  const page = Math.max(1, filters.page ?? 1);
  const whereSql = `WHERE ${where.join(" AND ")}`;

  const [list, count] = await Promise.all([
    mlsPool.query<Row>(
      `${SELECT} ${whereSql} ORDER BY ${order}, "listingKey" LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
      values,
    ),
    mlsPool.query<{ n: string }>(`SELECT count(*)::text AS n FROM "MlsListing" ${whereSql}`, values),
  ]);
  return { listings: list.rows.map(toListing), total: Number(count.rows[0]?.n ?? 0), page };
}

export async function getMlsListing(listingKey: string) {
  const { rows } = await mlsPool.query<Row>(`${SELECT} WHERE "listingKey" = $1`, [listingKey]);
  return rows[0] ? toListing(rows[0]) : null;
}

export async function getMlsFacets() {
  const [cities, types] = await Promise.all([
    mlsPool.query<{ value: string; n: number }>(
      `SELECT "city" AS value, count(*)::int AS n FROM "MlsListing" WHERE "city" <> '' GROUP BY 1 ORDER BY 2 DESC`,
    ),
    mlsPool.query<{ value: string; n: number }>(
      `SELECT "propertyType" AS value, count(*)::int AS n FROM "MlsListing" WHERE "propertyType" <> '' GROUP BY 1 ORDER BY 2 DESC`,
    ),
  ]);
  return { cities: cities.rows, types: types.rows };
}

export async function getSimilarMls(listing: MlsListing, limit = 3) {
  const { rows } = await mlsPool.query<Row>(
    `${SELECT} WHERE "listingKey" <> $1 AND "city" = $2 AND "price" BETWEEN $3 AND $4
     ORDER BY abs("price" - $5), "listingKey" LIMIT ${limit}`,
    [listing.listingKey, listing.city, Math.round(listing.price * 0.8), Math.round(listing.price * 1.2), listing.price],
  );
  return rows.map(toListing);
}
