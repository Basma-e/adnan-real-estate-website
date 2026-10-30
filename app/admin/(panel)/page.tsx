import Link from "next/link";
import { db } from "@/lib/db";

export default async function AdminDashboardPage() {
  const [listings, leads, testimonials] = await Promise.all([
    db.listing.count(),
    db.lead.count(),
    db.testimonial.count(),
  ]);

  const cards = [
    { label: "Listings", value: listings, href: "/admin/listings", action: "Manage listings" },
    { label: "Leads", value: leads, href: "/admin/leads", action: "Open inbox" },
    {
      label: "Testimonials",
      value: testimonials,
      href: "/admin/testimonials",
      action: "Edit reviews",
    },
  ];

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#0c2340]">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">A quick look at what is saved in the database.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
          >
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-4xl font-semibold text-[#0c2340]">{card.value}</p>
            <p className="mt-4 text-sm font-semibold text-cyan-700">{card.action}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
