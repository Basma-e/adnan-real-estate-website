import { db } from "@/lib/db";
import { unauthorizedResponse } from "@/lib/admin-session";
import { revalidateContent } from "@/lib/revalidate-content";
import { firstZodError, testimonialWriteSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = testimonialWriteSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const testimonial = await db.testimonial.create({
    data: {
      quote: parsed.data.quote,
      name: parsed.data.name,
      detail: parsed.data.detail,
      published: parsed.data.published ?? true,
    },
  });

  revalidateContent();
  return Response.json({ ok: true, id: testimonial.id });
}
