import { TestimonialManager } from "@/app/admin/_components/testimonial-manager";
import { db } from "@/lib/db";

export default async function AdminTestimonialsPage() {
  const testimonials = await db.testimonial.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#0c2340]">Testimonials</h1>
        <p className="mt-1 text-sm text-slate-600">Published reviews appear on the public site.</p>
      </div>
      <TestimonialManager
        initial={testimonials.map((item) => ({
          id: item.id,
          quote: item.quote,
          name: item.name,
          detail: item.detail,
          published: item.published,
        }))}
      />
    </div>
  );
}
