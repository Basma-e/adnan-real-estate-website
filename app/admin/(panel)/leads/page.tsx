import { db } from "@/lib/db";

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export default async function AdminLeadsPage() {
  const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#0c2340]">Leads</h1>
        <p className="mt-1 text-sm text-slate-600">{leads.length} saved</p>
      </div>
      {leads.length === 0 ? (
        <p className="rounded-3xl bg-white p-5 text-sm text-slate-600 ring-1 ring-slate-200">
          No leads yet. New contact, valuation, listing, and buyer forms will show up here.
        </p>
      ) : (
        <ul className="grid gap-3">
          {leads.map((lead) => (
            <li key={lead.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">{lead.type}</p>
                <p className="text-xs text-slate-500">{when.format(lead.createdAt)}</p>
              </div>
              <h2 className="mt-2 text-lg font-semibold text-[#0c2340]">{lead.name}</h2>
              <p className="text-sm text-slate-700">
                <a className="text-cyan-800 underline" href={`mailto:${lead.email}`}>
                  {lead.email}
                </a>
                {lead.phone ? ` · ${lead.phone}` : ""}
              </p>
              {lead.address ? <p className="mt-2 text-sm text-slate-700">{lead.address}</p> : null}
              {lead.listingSlug ? (
                <p className="mt-1 text-sm text-slate-500">Listing: {lead.listingSlug}</p>
              ) : null}
              {lead.message ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{lead.message}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
