import { notFound } from "next/navigation";
import { ListingForm } from "@/app/admin/_components/listing-form";
import { db } from "@/lib/db";

function galleryText(value: string) {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string").join("\n");
    }
  } catch {
    return "";
  }
  return "";
}

function statusOf(value: string): "active" | "pending" | "sold" {
  if (value === "pending" || value === "sold") return value;
  return "active";
}

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await db.listing.findUnique({ where: { id } });
  if (!listing) notFound();

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold text-[#0c2340]">Edit listing</h1>
      <ListingForm
        initial={{
          id: listing.id,
          title: listing.title,
          slug: listing.slug,
          address: listing.address,
          city: listing.city,
          state: listing.state,
          zip: listing.zip,
          price: listing.price,
          beds: listing.beds,
          baths: listing.baths,
          sqft: listing.sqft,
          status: statusOf(listing.status),
          description: listing.description,
          imageUrl: listing.imageUrl,
          gallery: galleryText(listing.gallery),
          realtorUrl: listing.realtorUrl ?? "",
          published: listing.published,
        }}
      />
    </div>
  );
}
