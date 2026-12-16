import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BuyerSteps } from "@/components/buy/buyer-steps";
import { CalculatorSuite } from "@/components/buy/calculator-suite";
import { LeadForm } from "@/components/lead-form";
import { BookCallButton } from "@/components/site-modals";

export const metadata: Metadata = {
  title: "Buying a home in Edmonton: step-by-step guide",
  description:
    "A step-by-step guide to buying a home in Edmonton, with Canadian mortgage, affordability and closing cost calculators, from Adnan Shaben, REALTOR® at Sable Realty.",
};

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow = "font-heading text-xs font-bold tracking-[0.2em] text-muted uppercase";
const h2 = "font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl";

const PROGRAMS = [
  {
    name: "First Home Savings Account",
    short: "FHSA",
    text: "Put in up to $8,000 a year ($40,000 in total). It lowers your taxes going in and comes out tax-free for your first home.",
    href: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html",
  },
  {
    name: "Home Buyers' Plan",
    short: "RRSP",
    text: "Take up to $60,000 out of your RRSP for your first home, tax-free, and pay it back over the years after. You can use it with an FHSA.",
    href: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan.html",
  },
  {
    name: "First-time buyer GST rebate",
    short: "New builds",
    text: "Buying a brand-new home? First-time buyers can get all the GST back on homes up to $1 million (up to $50,000), and part of it up to $1.5 million.",
    href: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/gst-hst-rebates/first-time-home-buyers-gst-hst-rebate.html",
  },
];

const FAQ = [
  {
    q: "How much do I need saved to buy?",
    a: "Your down payment (at least 5% on a home up to $500,000) plus closing costs. In Alberta there's no land transfer tax, so closing costs are lower than in most provinces: mainly Land Titles fees, your lawyer and a home inspection. The Cash to close calculator above adds it up.",
  },
  {
    q: "How long does buying a home take?",
    a: "Most buyers find a home in a few weeks to a few months. After your offer is accepted, conditions usually take about a week, and closing is often 30 to 60 days later. We pick the dates that work for you.",
  },
  {
    q: "Should I get pre-approved before I start looking?",
    a: "Yes. It tells you your real budget, holds a rate for a while, and shows sellers you're serious. It's free and doesn't commit you to anything.",
  },
  {
    q: "Can I buy before I sell my current home?",
    a: "Yes, with a plan. We can make your offer conditional on selling, line up the two possession dates, or talk to your lender about bridge financing. Book a call and we'll map out the order.",
  },
];

export default function BuyPage() {
  return (
    <>
      {/* Hero */}
      <section
        className={`${wrap} grid items-center gap-10 pt-10 pb-16 sm:pt-14 lg:grid-cols-[1.2fr_0.8fr] lg:pb-20`}
      >
        <div className="flex min-w-0 flex-col gap-6">
          <p className={`rise ${eyebrow}`}>Buying in Edmonton</p>
          <h1 className="rise font-heading text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.03em] text-navy sm:text-6xl xl:text-7xl">
            Buy with a <span className="marker">plan,</span>
            <br />
            not a guess.
          </h1>
          <p className="rise-2 max-w-xl text-lg leading-8 text-ink/85 sm:text-xl">
            Seven clear steps from your first call to your keys, with real Canadian numbers along
            the way. Whether it&apos;s your first home or your next one, I&apos;m with you the whole
            way.
          </p>
          <div className="rise-2 flex flex-col gap-3 sm:flex-row">
            <BookCallButton
              topic="buying"
              className="btn-lift min-h-14 rounded-full bg-navy px-8 font-heading text-base font-bold text-white"
            >
              Book a buyer call
            </BookCallButton>
            <Link
              href="/homes"
              className="btn-lift inline-flex min-h-14 items-center justify-center rounded-full border-2 border-gold px-8 font-heading text-base font-bold text-navy"
            >
              Search homes
            </Link>
          </div>
        </div>
        <div className="rise-2 rounded-[2rem] bg-navy p-6 text-white sm:p-8">
          <div className="flex items-center gap-4">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-gold">
              <Image
                src="/images/adnan-shaben.jpg"
                alt="Adnan Shaben"
                fill
                sizes="64px"
                className="object-cover object-top"
              />
            </span>
            <span>
              <span className="block font-heading text-lg font-bold">On this page</span>
              <span className="block text-sm text-white/75">
                Everything you need before you buy
              </span>
            </span>
          </div>
          <ul className="mt-6 grid gap-1">
            {[
              ["#steps", "The 7 steps to buying"],
              ["#calculators", "Payment, affordability and cash-to-close calculators"],
              ["#first-time", "First-time buyer programs"],
              ["#questions", "Common questions"],
            ].map(([href, text]) => (
              <li key={href}>
                <a
                  href={href}
                  className="flex min-h-12 items-center justify-between gap-4 rounded-2xl px-4 text-base hover:bg-white/10"
                >
                  {text}
                  <span aria-hidden="true" className="text-gold">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Steps */}
      <section id="steps" className="scroll-mt-24 bg-mist">
        <div className={`${wrap} py-16 sm:py-20`}>
          <p className={eyebrow}>The buyer&apos;s guide</p>
          <h2 className={`mt-3 mb-8 ${h2}`}>Your path to the keys</h2>
          <BuyerSteps />
        </div>
      </section>

      {/* Calculators */}
      <section id="calculators" className={`${wrap} scroll-mt-24 py-16 sm:py-20`}>
        {/* old link target from listing pages */}
        <span id="payment-estimate" className="block -translate-y-24" aria-hidden="true" />
        <p className={eyebrow}>Canadian calculators</p>
        <h2 className={`mt-3 mb-8 ${h2}`}>Run your numbers</h2>
        <CalculatorSuite />
      </section>

      {/* First-time buyer programs */}
      <section id="first-time" className="scroll-mt-24 bg-navy text-white">
        <div className={`${wrap} py-16 sm:py-20`}>
          <p className="font-heading text-xs font-bold tracking-[0.2em] text-gold uppercase">
            First-time buyers
          </p>
          <h2 className="mt-3 mb-8 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            Money you may not know you have
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {PROGRAMS.map((p) => (
              <article
                key={p.name}
                className="lift flex flex-col gap-3 rounded-[1.75rem] border border-gold/50 p-6 sm:p-7"
              >
                <span className="w-fit rounded-full bg-gold px-3 py-1 font-heading text-xs font-extrabold text-navy uppercase">
                  {p.short}
                </span>
                <h3 className="font-heading text-xl font-bold">{p.name}</h3>
                <p className="text-base leading-7 text-white/85">{p.text}</p>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto pt-2 font-heading text-sm font-bold text-gold underline-offset-4 hover:underline"
                >
                  Official details on Canada.ca ↗
                </a>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-6 text-white/70">
            First-time buyers with less than 20% down can also choose a 30-year mortgage. Rules
            change, so I&apos;ll confirm what you qualify for on our call.
          </p>
        </div>
      </section>

      {/* FAQ + form */}
      <section className={`${wrap} grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]`}>
        <div id="questions" className="scroll-mt-24">
          <p className={eyebrow}>Common questions</p>
          <h2 className={`mt-3 mb-6 ${h2}`}>Good to know</h2>
          <div className="grid gap-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-3xl border border-line bg-white px-6 py-5 open:shadow-[0_8px_24px_rgb(20_40_75/0.06)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-bold text-navy">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="text-2xl text-gold transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-base leading-7 text-ink/85">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-[0_14px_40px_rgb(20_40_75/0.08)] sm:p-8">
          <h2 className="font-heading text-2xl font-extrabold text-navy">
            Tell me what you&apos;re looking for
          </h2>
          <p className="mt-2 mb-4 text-base leading-7 text-ink/80">
            Budget, areas, timeline, anything. I&apos;ll reply with homes and a plan.
          </p>
          <LeadForm type="buyer" legend="Buyer inquiry" submitLabel="Send to Adnan" />
        </div>
      </section>
    </>
  );
}
