import type { MetadataRoute } from "next";
import { unstable_rethrow } from "next/navigation";
import { areas } from "@/lib/areas";
import { getPublishedListings } from "@/lib/listings";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "/about", "/listings", "/buy", "/sell", "/contact", "/areas"];
  const areaPaths = areas.map((area) => `/areas/${area.slug}`);
  let listingPaths: string[] = [];

  try {
    const listings = await getPublishedListings();
    listingPaths = listings
      .filter((listing) => listing.published)
      .map((listing) => `/listings/${listing.slug}`);
  } catch (error) {
    unstable_rethrow(error);
    listingPaths = [];
  }

  const base = getSiteUrl();
  return [...staticPaths, ...areaPaths, ...listingPaths].map((path) => ({
    url: `${base}${path || "/"}`,
  }));
}
