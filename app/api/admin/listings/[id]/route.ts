import { db } from "@/lib/db";
import { unauthorizedResponse } from "@/lib/admin-session";
import { revalidateContent } from "@/lib/revalidate-content";
import { uniqueSlug } from "@/lib/slug";
import { firstZodError, listingPatchSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  const { id } = await context.params;
  const existing = await db.listing.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Listing not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = listingPatchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  const slug =
    data.slug !== undefined
      ? await uniqueSlug(data.slug.trim() || data.title || existing.title, existing.id)
      : undefined;

  const listing = await db.listing.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(slug !== undefined ? { slug } : {}),
      ...(data.address !== undefined ? { address: data.address } : {}),
      ...(data.city !== undefined ? { city: data.city } : {}),
      ...(data.state !== undefined ? { state: data.state } : {}),
      ...(data.zip !== undefined ? { zip: data.zip } : {}),
      ...(data.price !== undefined ? { price: data.price } : {}),
      ...(data.beds !== undefined ? { beds: data.beds } : {}),
      ...(data.baths !== undefined ? { baths: data.baths } : {}),
      ...(data.sqft !== undefined ? { sqft: data.sqft } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
      ...(data.gallery !== undefined ? { gallery: JSON.stringify(data.gallery) } : {}),
      ...(data.realtorUrl !== undefined ? { realtorUrl: data.realtorUrl } : {}),
      ...(data.published !== undefined ? { published: data.published } : {}),
    },
  });

  revalidateContent(existing.slug);
  if (listing.slug !== existing.slug) revalidateContent(listing.slug);
  return Response.json({ ok: true, id: listing.id, slug: listing.slug });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  const { id } = await context.params;
  const existing = await db.listing.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Listing not found" }, { status: 404 });
  }

  await db.listing.delete({ where: { id } });
  revalidateContent(existing.slug);
  return Response.json({ ok: true });
}
