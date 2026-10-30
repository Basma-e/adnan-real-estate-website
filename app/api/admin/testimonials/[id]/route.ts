import { db } from "@/lib/db";
import { unauthorizedResponse } from "@/lib/admin-session";
import { revalidateContent } from "@/lib/revalidate-content";
import { firstZodError, testimonialPatchSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  const { id } = await context.params;
  const existing = await db.testimonial.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Testimonial not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = testimonialPatchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  await db.testimonial.update({
    where: { id },
    data: {
      ...(data.quote !== undefined ? { quote: data.quote } : {}),
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.detail !== undefined ? { detail: data.detail } : {}),
      ...(data.published !== undefined ? { published: data.published } : {}),
    },
  });

  revalidateContent();
  return Response.json({ ok: true, id });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  const { id } = await context.params;
  const existing = await db.testimonial.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Testimonial not found" }, { status: 404 });
  }

  await db.testimonial.delete({ where: { id } });
  revalidateContent();
  return Response.json({ ok: true });
}
