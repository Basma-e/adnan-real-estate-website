import { Resend } from "resend";

type LeadEmail = {
  type: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  address: string;
  listingSlug: string;
};

export async function sendLeadEmail(lead: LeadEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_EMAIL;

  if (!apiKey || !to) {
    console.warn(
      "Lead saved, but email was not sent. Set RESEND_API_KEY and LEAD_EMAIL to enable lead email.",
    );
    return;
  }

  const from = process.env.EMAIL_FROM || "Adnan Realty <onboarding@resend.dev>";

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to,
      replyTo: lead.email,
      subject:
        lead.type === "showing"
          ? `Showing request from ${lead.name}`
          : lead.type === "call"
            ? `Call request from ${lead.name}`
            : `New ${lead.type} lead from ${lead.name}`,
      text: [
        `Type: ${lead.type}`,
        `Name: ${lead.name}`,
        `Email: ${lead.email}`,
        `Phone: ${lead.phone || "(none)"}`,
        `Address: ${lead.address || "(none)"}`,
        `Listing: ${lead.listingSlug || "(none)"}`,
        "",
        lead.message || "(no message)",
      ].join("\n"),
    });

    if (result.error) {
      console.error("Lead email failed:", result.error.message);
    }
  } catch (error) {
    console.error("Lead email failed:", error);
  }
}
