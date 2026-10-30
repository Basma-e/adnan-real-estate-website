import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/lead-form";
import { MortgageCalculator } from "@/components/mortgage-calculator";
import { buttonLine, eyebrowClass, shell } from "@/lib/site";

export const metadata: Metadata = {
  title: "Buy",
  description:
    "How buying a home in North Edmonton works with Adnan Shaben, REALTOR® at Sable Realty.",
};

const steps = [
  {
    title: "Tell Adnan what you need",
    text: "Share your timing, budget, and the North Edmonton communities you want to see. The area pages cover Castle Downs, far-north new builds, and the mature river valley.",
  },
  {
    title: "Review published homes",
    text: "Start with the listings on this site.",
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
        Buying a home in North Edmonton
      </h1>
      <div className="mt-4 max-w-2xl space-y-4 text-base leading-7 text-ink">
        <p>
          Adnan Shaben, B.Com., is a REALTOR® with Sable Realty and has been since
          2021. He helps people buy, sell, and invest in North Edmonton.
        </p>
        <p>Helping you buy, sell, and invest with confidence.</p>
      </div>
      <Link href="/areas" className={`${buttonLine} mt-8`}>
        View areas
      </Link>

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
