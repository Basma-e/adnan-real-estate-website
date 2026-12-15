// Sends each website lead to Adnan's CRM (shaben-crm.vercel.app) so it shows up
// as a contact with a phone alert. Runs on the server after the lead is saved here,
// so a CRM hiccup never stops the form from working or the email from sending.

const DEFAULT_CRM_LEAD_URL = "https://iyoxsqagvcifklopfyfx.supabase.co/functions/v1/lead";

type CrmLead = {
  type: "contact" | "valuation" | "listing" | "buyer";
  name: string;
  email: string;
  phone: string;
  message: string;
  address: string;
  listingSlug: string;
};

const SOURCES: Record<CrmLead["type"], string> = {
  contact: "Website",
  valuation: "Website: home value",
  listing: "Website: listing",
  buyer: "Website: buyer",
};

function buildMessage(lead: CrmLead) {
  const lines: string[] = [];
  // "home value" in the text tells the CRM to file this person as a seller.
  if (lead.type === "valuation") {
    lines.push(`Home value request${lead.address ? ` for ${lead.address}` : ""}.`);
  } else if (lead.address) {
    lines.push(`Address: ${lead.address}`);
  }
  if (lead.type === "listing" && lead.listingSlug) {
    lines.push(`Asked about listing: ${lead.listingSlug}`);
  }
  if (lead.type === "buyer") lines.push("Buyer inquiry.");
  if (lead.message) lines.push(lead.message);
  return lines.join("\n").slice(0, 2000);
}

export async function sendLeadToCrm(lead: CrmLead) {
  const url = process.env.CRM_LEAD_URL?.trim() || DEFAULT_CRM_LEAD_URL;
  if (process.env.CRM_LEAD_URL?.trim() === "off") return;

  const page =
    lead.type === "listing" && lead.listingSlug ? `/listings/${lead.listingSlug}` : `/${lead.type}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        message: buildMessage(lead),
        source: SOURCES[lead.type],
        page,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error("CRM lead forward failed:", response.status, await response.text());
    }
  } catch (error) {
    console.error("CRM lead forward failed:", error);
  }
}
