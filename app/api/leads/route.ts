import { db } from "@/lib/db";
import { sendLeadToCrm } from "@/lib/crm";
import { sendLeadEmail } from "@/lib/email";
import { firstZodError, leadSchema } from "@/lib/validators";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (
    body &&
    typeof body === "object" &&
    "company" in body &&
    typeof body.company === "string" &&
    body.company.trim().length > 0
  ) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const lead = parsed.data;
  if (lead.type === "valuation" && lead.address.length === 0) {
    return Response.json(
      { error: "Address is required for a valuation request." },
      { status: 400 },
    );
  }

  try {
    await db.lead.create({
      data: {
        type: lead.type,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        message: lead.message,
        address: lead.address,
        listingSlug: lead.listingSlug,
      },
    });
  } catch (error) {
    console.error("Lead save failed:", error);
    return Response.json({ error: "Could not save the lead" }, { status: 500 });
  }

  await Promise.all([sendLeadEmail(lead), sendLeadToCrm(lead)]);
  return Response.json({ ok: true }, { status: 201 });
}
