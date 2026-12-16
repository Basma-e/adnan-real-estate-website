// Sends each website lead to Adnan's CRM (shaben-crm.vercel.app) so it shows up
// as a contact with a phone alert. Runs on the server after the lead is saved here,
// so a CRM hiccup never stops the form from working or the email from sending.

import { formatShowingDay } from "@/lib/showing";
import type { Lead } from "@/lib/validators";

const DEFAULT_CRM_LEAD_URL = "https://iyoxsqagvcifklopfyfx.supabase.co/functions/v1/lead";

type CrmLead = Pick<
  Lead,
  "type" | "name" | "email" | "phone" | "message" | "address" | "listingSlug" | "showing" | "call"
>;

const SOURCES: Record<CrmLead["type"], string> = {
  contact: "Website",
  valuation: "Website: home value",
  listing: "Website: listing",
  buyer: "Website: buyer",
  showing: "Website: showing",
  call: "Website: call",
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
    lines.push(`Asked about home: ${lead.listingSlug}`);
  }
  if (lead.type === "buyer") lines.push("Buyer inquiry.");
  if (lead.message) lines.push(lead.message);
  return lines.join("\n").slice(0, 2000);
}

export async function sendLeadToCrm(lead: CrmLead) {
  const url = process.env.CRM_LEAD_URL?.trim() || DEFAULT_CRM_LEAD_URL;
  if (process.env.CRM_LEAD_URL?.trim() === "off") return;

  const page = lead.listingSlug.startsWith("mls-")
    ? `/homes/${lead.listingSlug.slice(4)}`
    : (lead.type === "listing" || lead.type === "showing") && lead.listingSlug
      ? `/listings/${lead.listingSlug}`
      : `/${lead.type}`;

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
        // Showing requests also become a to-do in the CRM, due today.
        task: lead.showing
          ? {
              title: `Confirm showing: ${lead.name}${lead.showing.listing ? `, ${lead.showing.listing}` : ""}`,
              notes: `Wants ${formatShowingDay(lead.showing.date)} (${lead.showing.time}). Call or text ${lead.phone} to confirm, then book it.`,
            }
          : lead.call
            ? {
                title: `Call back: ${lead.name}`,
                notes: `Asked for a call ${formatShowingDay(lead.call.date)} (${lead.call.time}) about ${lead.call.topic.replace("-", " ")}. Phone: ${lead.phone}.`,
              }
            : undefined,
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
