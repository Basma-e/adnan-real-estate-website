import type { Metadata } from "next";
import { LeadForm } from "@/components/lead-form";
import { MortgageCalculator } from "@/components/mortgage-calculator";
import { eyebrowClass, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Buy",
  description: `How buying a home in ${site.city} works with Adnan at ${site.brokerage}.`,
};

const steps = [
  {
    title: "Tell Adnan what you need",
    text: `Share your timing, budget, and the parts of ${site.city} you want to see.`,
  },
  {
    title: "Review published homes",
    text: "Start with the listings on this site. A live search of every home for sale comes later, after Sable Realty approves a listing feed.",
  },
  {
    title: "Walk through an offer",
    text: "Adnan explains price, terms, and what happens next. This page is not legal advice.",
  },
  {
    title: "Close with a plan",
    text: "After an accepted offer, Adnan helps you keep track of the next steps.",
  },
];

export default function BuyPage() {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>Buy</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 max-w-3xl text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        Buying a home in {site.city}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
        A simple outline of how Adnan works with buyers. Neighborhood names and contact
        details elsewhere on this site are samples.
      </p>

      <ol className="mt-12 grid gap-6 lg:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step.title} className="border border-line p-6">
            <p className="text-xs font-medium tracking-[0.18em] text-navy uppercase">
              Step {index + 1}
            </p>
            <h2 className="mt-3 text-2xl font-medium tracking-tight text-navy">{step.title}</h2>
            <p className="mt-3 text-base leading-7 text-ink">{step.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-12 lg:grid-cols-2">
        <LeadForm
          type="buyer"
          legend="Buyer inquiry"
          submitLabel="Send inquiry"
        />
        <MortgageCalculator />
      </div>
    </div>
  );
}
