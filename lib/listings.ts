import { connection } from "next/server";
import type { Listing as ListingRow, Testimonial as TestimonialRow } from "@prisma/client";
import { db } from "@/lib/db";

export type ListingStatus = "active" | "pending" | "sold";

export type Listing = {
  id: string;
  slug: string;
  title: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  status: ListingStatus;
  description: string;
  imageUrl: string;
  gallery: string[];
  realtorUrl: string;
  published: boolean;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  published: boolean;
};

export type ListingFilters = {
  city?: string;
  status?: string;
  beds?: string;
  maxPrice?: string;
};

const listingStatuses: ListingStatus[] = ["active", "pending", "sold"];

function clean(value?: string) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseStatus(value?: string): ListingStatus | undefined {
  const status = clean(value);
  if (status && listingStatuses.includes(status as ListingStatus)) {
    return status as ListingStatus;
  }
  return undefined;
}

function parseNumber(value?: string) {
  const text = clean(value);
  if (!text) return undefined;
  const number = Number(text);
  return Number.isFinite(number) ? number : undefined;
}

function parseGallery(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed;
    }
  } catch {
    return [];
  }
  return [];
}

function toStatus(value: string): ListingStatus {
  return listingStatuses.includes(value as ListingStatus) ? (value as ListingStatus) : "active";
}

function toListing(row: ListingRow): Listing {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    address: row.address,
    city: row.city,
    state: row.state,
    zip: row.zip,
    price: row.price,
    beds: row.beds,
    baths: row.baths,
    sqft: row.sqft,
    status: toStatus(row.status),
    description: row.description,
    imageUrl: row.imageUrl,
    gallery: parseGallery(row.gallery),
    realtorUrl: row.realtorUrl ?? "",
    published: row.published,
  };
}

function toTestimonial(row: TestimonialRow): Testimonial {
  return {
    id: row.id,
    quote: row.quote,
    name: row.name,
    detail: row.detail,
    published: row.published,
  };
}

/** A vacant development site is stored with 0 beds so it is not treated as a home. */
export function isDevelopmentSite(listing: { beds: number }) {
  return listing.beds <= 0;
}

export async function getPublishedListings(filters?: ListingFilters): Promise<Listing[]> {
  await connection();

  const city = clean(filters?.city);
  const status = parseStatus(filters?.status);
  const beds = parseNumber(filters?.beds);
  const maxPrice = parseNumber(filters?.maxPrice);

  const rows = await db.listing.findMany({
    where: {
      published: true,
      ...(city ? { city } : {}),
      ...(status ? { status } : {}),
      ...(beds !== undefined && beds > 0 ? { beds: { gte: beds } } : {}),
      ...(maxPrice !== undefined ? { price: { lte: maxPrice } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map(toListing);
}

export async function getListingBySlug(slug: string): Promise<Listing | null> {
  await connection();
  const row = await db.listing.findFirst({
    where: { slug, published: true },
  });
  return row ? toListing(row) : null;
}

export async function getFeaturedListings(): Promise<Listing[]> {
  await connection();

  const home = { published: true, beds: { gt: 0 } };

  const active = await db.listing.findMany({
    where: { ...home, status: "active" },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  if (active.length >= 3) return active.map(toListing);

  const rest = await db.listing.findMany({
    where: {
      ...home,
      id: { notIn: active.map((row) => row.id) },
    },
    orderBy: { createdAt: "desc" },
    take: 3 - active.length,
  });

  return [...active, ...rest].map(toListing);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  await connection();
  const rows = await db.testimonial.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toTestimonial);
}

export async function getListingCities(): Promise<string[]> {
  await connection();
  const rows = await db.listing.findMany({
    where: { published: true },
    select: { city: true },
    distinct: ["city"],
    orderBy: { city: "asc" },
  });
  return rows.map((row) => row.city).filter((city) => city.trim().length > 0);
}
