import Link from "next/link";
import { db } from "@/lib/db";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default async function AdminListingsPage() {
  const listings = await db.listing.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0c2340]">Listings</h1>
          <p className="mt-1 text-sm text-slate-600">{listings.length} saved</p>
        </div>
        <Link
          href="/admin/listings/new"
          className="inline-flex justify-center rounded-full bg-[#0c2340] px-5 py-2.5 text-sm font-semibold text-white"
        >
          New listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="rounded-3xl bg-white p-5 text-sm text-slate-600 ring-1 ring-slate-200">
          No listings yet.
        </p>
      ) : (
        <ul className="grid gap-3">
          {listings.map((listing) => (
            <li key={listing.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-[#0c2340]">{listing.title}</h2>
                    <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-cyan-800">
                      {listing.status}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      {listing.published ? "Published" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {listing.address}, {listing.city}
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    {money.format(listing.price)} · {listing.beds} bd · {listing.baths} ba ·{" "}
                    {listing.sqft.toLocaleString("en-US")} sqft
                  </p>
                </div>
                <Link
                  href={`/admin/listings/${listing.id}`}
                  className="inline-flex justify-center rounded-full border border-[#0c2340] px-4 py-2 text-sm font-semibold text-[#0c2340]"
                >
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
