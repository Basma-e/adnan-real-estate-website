import { db } from "@/lib/db";
import { unauthorizedResponse } from "@/lib/admin-session";
import { revalidateContent } from "@/lib/revalidate-content";
import { uniqueSlug } from "@/lib/slug";
import { firstZodError, listingWriteSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = listingWriteSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  const slug = await uniqueSlug(data.slug?.trim() || data.title);

  const listing = await db.listing.create({
    data: {
      title: data.title,
      slug,
      address: data.address,
      city: data.city,
      state: data.state,
      zip: data.zip,
      price: data.price,
      beds: data.beds,
      baths: data.baths,
      sqft: data.sqft,
      status: data.status,
      description: data.description,
      imageUrl: data.imageUrl,
      gallery: JSON.stringify(data.gallery ?? []),
      realtorUrl: data.realtorUrl ?? "",
      published: data.published ?? true,
    },
  });

  revalidateContent(listing.slug);
  return Response.json({ ok: true, id: listing.id, slug: listing.slug });
}
