import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BuyerSteps } from "@/components/buy/buyer-steps";
import { CalculatorSuite } from "@/components/buy/calculator-suite";
import { LeadForm } from "@/components/lead-form";
import { BookCallButton } from "@/components/site-modals";
import { PhotoSlot } from "@/components/photo-slot";
import { SilkShader } from "@/components/silk-shader";
import { BUY_PHOTOS } from "@/lib/buy-photos";

export const metadata: Metadata = {
  title: "Buying a home in Edmonton: step-by-step guide",
  description:
    "A step-by-step guide to buying a home in Edmonton, with mortgage, affordability and closing cost calculators, from Adnan Shaben, REALTOR® at Sable Realty.",
};

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow = "font-heading text-xs font-bold tracking-[0.2em] text-muted uppercase";
const h2 = "text-balance font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl";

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
      {/* Hero: silk shader (or a photo, once chosen) */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <SilkShader glow={0.55} />
        {BUY_PHOTOS.hero ? (
          <div aria-hidden="true" className="absolute inset-0">
            <PhotoSlot
              src={BUY_PHOTOS.hero.src}
              alt=""
              label=""
              position={BUY_PHOTOS.hero.position}
              className="h-full w-full"
              sizes="100vw"
              priority
            />
            {/* Navy wash keeps the headline readable on every screen size */}
            <div className="absolute inset-0 bg-navy/72 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/55 lg:to-navy/0" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/80 to-transparent" />
          </div>
        ) : null}
        {BUY_PHOTOS.hero ? <SilkShader overlay glow={0.4} /> : null}
        <div
          className={`${wrap} relative grid items-center gap-12 pt-14 pb-20 sm:pt-20 lg:grid-cols-[1.25fr_0.75fr] lg:pt-24 lg:pb-28`}
        >
          <div className="flex min-w-0 flex-col gap-7">
            <p className="rise flex items-center gap-3 font-heading text-xs font-bold tracking-[0.28em] text-gold uppercase">
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              Buying in Edmonton
            </p>
            <h1 className="rise font-heading text-[2.7rem] leading-[1.02] font-extrabold tracking-[-0.03em] sm:text-6xl xl:text-[5.25rem]">
              Buy with a <span className="text-gold">plan,</span>
              <br />
              <span className="font-light text-white/90">not a guess.</span>
            </h1>
            <p className="rise-2 max-w-xl text-lg leading-8 text-white/80 sm:text-xl">
              Seven clear steps from your first call to your keys, with real numbers along the way.
              Whether it&apos;s your first home or your next one, I&apos;m with you the whole way.
            </p>
            <div className="rise-2 flex flex-col gap-3 sm:flex-row">
              <BookCallButton
                topic="buying"
                className="btn-lift min-h-14 rounded-full bg-gold px-8 font-heading text-base font-bold text-navy shadow-[0_10px_30px_rgb(201_165_92/0.35)]"
              >
                Book a buyer call
              </BookCallButton>
              <Link
                href="/homes"
                className="btn-lift inline-flex min-h-14 items-center justify-center rounded-full border border-white/40 px-8 font-heading text-base font-bold text-white backdrop-blur-sm hover:bg-white/10"
              >
                Search homes
              </Link>
            </div>
            <nav aria-label="On this page" className="rise-3 mt-2 flex flex-wrap gap-2">
              {[
                ["#steps", "The 7 steps"],
                ["#calculators", "Calculators"],
                ["#first-time", "First-time buyers"],
                ["#questions", "Questions"],
              ].map(([href, text]) => (
                <a
                  key={href}
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white/85 backdrop-blur-md transition hover:border-gold/60 hover:text-white"
                >
                  {text}
                </a>
              ))}
            </nav>
          </div>

          {/* Portrait */}
          <div className="rise-2 relative mx-auto w-full max-w-sm lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] border border-gold/50 bg-navy/40 p-2 shadow-[0_40px_80px_rgb(0_0_0/0.35)]">
              <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[1.6rem]">
                <Image
                  src="/images/adnan-shaben.jpg"
                  alt="Adnan Shaben, REALTOR®"
                  fill
                  priority
                  sizes="(min-width: 1024px) 30vw, 80vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
            <div className="absolute -bottom-5 left-1/2 w-[85%] -translate-x-1/2 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 text-center backdrop-blur-xl">
              <p className="font-heading text-sm font-bold">Adnan Shaben</p>
              <p className="text-xs tracking-wide text-white/75">REALTOR® · Sable Realty</p>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section id="steps" className="scroll-mt-24">
        <div className={`${wrap} py-20 sm:py-28`}>
          <div className="mb-10 flex flex-col gap-3 sm:mb-14">
            <p className={eyebrow}>The buyer&apos;s guide</p>
            <h2 className={h2}>Your path to the keys</h2>
            <p className="max-w-2xl text-lg leading-8 text-ink/75">
              Tap any step. You&apos;ll always know where you are, what&apos;s next, and what it
              takes to get there.
            </p>
          </div>
          <BuyerSteps />
        </div>
      </section>

      {/* Feature photo band */}
      {BUY_PHOTOS.band ? (
        <section className="relative isolate">
          <PhotoSlot
            src={BUY_PHOTOS.band.src}
            alt={BUY_PHOTOS.band.alt}
            label=""
            position={BUY_PHOTOS.band.position}
            className="h-[22rem] w-full sm:h-[30rem] lg:h-[34rem]"
            sizes="100vw"
          />
          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy/90 via-navy/30 to-transparent">
            <div className={`${wrap} pb-10 sm:pb-14`}>
              <p className="max-w-2xl font-heading text-3xl leading-tight font-extrabold text-white sm:text-5xl">
                Picture the day the keys are <span className="text-gold">yours.</span>
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Calculators */}
      <section id="calculators" className="scroll-mt-24 bg-mist/60">
        <span id="payment-estimate" className="block -translate-y-24" aria-hidden="true" />
        <div className={`${wrap} py-20 sm:py-28`}>
          <div className="mb-10 flex flex-col gap-3">
            <p className={eyebrow}>Calculators</p>
            <h2 className={h2}>Run your numbers</h2>
            <p className="max-w-2xl text-lg leading-8 text-ink/75">
              The same maths lenders use. Know your payment, your budget and your cash to close
              before you fall in love with a home.
            </p>
          </div>
          <CalculatorSuite />
        </div>
      </section>

      {/* First-time buyer programs */}
      <section id="first-time" className="relative isolate scroll-mt-24 overflow-hidden text-white">
        <SilkShader glow={0.4} />
        <div className={`${wrap} relative py-20 sm:py-28`}>
          <p className="flex items-center gap-3 font-heading text-xs font-bold tracking-[0.28em] text-gold uppercase">
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            First-time buyers
          </p>
          <h2 className="mt-4 mb-10 max-w-3xl text-balance font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
            Money you may not know you <span className="text-gold">have</span>
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {PROGRAMS.map((p) => (
              <article
                key={p.name}
                className="lift flex flex-col gap-3 rounded-[1.75rem] border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-8"
              >
                <span className="w-fit rounded-full border border-gold/60 px-3 py-1 font-heading text-xs font-extrabold tracking-[0.15em] text-gold uppercase">
                  {p.short}
                </span>
                <h3 className="font-heading text-xl font-bold">{p.name}</h3>
                <p className="text-base leading-7 text-white/80">{p.text}</p>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex min-h-11 items-center self-start font-heading text-sm font-bold text-gold underline-offset-4 hover:underline"
                >
                  Official details ↗
                </a>
              </article>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-sm leading-6 text-white/65">
            First-time buyers with less than 20% down can also choose a 30-year mortgage. Rules
            change, so I&apos;ll confirm what you qualify for on our call.
          </p>
        </div>
      </section>

      {/* FAQ + form */}
      <section className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr]`}>
        <div id="questions" className="scroll-mt-24">
          <p className={eyebrow}>Common questions</p>
          <h2 className={`mt-3 mb-8 ${h2}`}>Good to know</h2>
          <div className="grid gap-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-3xl border border-line bg-white px-6 py-5 transition open:shadow-[0_14px_40px_rgb(20_40_75/0.08)]"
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
        <div className="self-start rounded-[2rem] bg-white p-6 shadow-[0_24px_60px_rgb(20_40_75/0.10)] ring-1 ring-navy/5 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-gold">
              <Image
                src="/images/adnan-shaben.jpg"
                alt=""
                fill
                sizes="56px"
                className="object-cover object-top"
              />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-navy">
                Tell me what you want
              </h2>
              <p className="text-sm text-muted">Every message comes straight to me.</p>
            </div>
          </div>
          <p className="mt-4 mb-4 text-base leading-7 text-ink/80">
            Budget, areas, timeline, anything. I&apos;ll come back with homes and a plan.
          </p>
          <LeadForm type="buyer" legend="Buyer inquiry" submitLabel="Send to Adnan" />
        </div>
      </section>

      {/* Closing call to action */}
      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.6} />
        <div
          className={`${wrap} relative flex flex-col items-center gap-6 py-20 text-center sm:py-24`}
        >
          <h2 className="max-w-3xl text-balance font-heading text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            Your next home starts with a <span className="text-gold">15-minute call.</span>
          </h2>
          <p className="max-w-xl text-lg leading-8 text-white/80">
            No pressure and no obligation. Just a clear plan and honest answers.
          </p>
          <BookCallButton
            topic="buying"
            className="btn-lift min-h-14 rounded-full bg-gold px-10 font-heading text-base font-bold text-navy shadow-[0_10px_30px_rgb(201_165_92/0.35)]"
          >
            Book a buyer call
          </BookCallButton>
        </div>
      </section>
    </>
  );
}
