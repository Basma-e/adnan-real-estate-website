import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { LeadForm } from "@/components/lead-form";
import { MyListingCard } from "@/components/my-listing-card";
import { BookCallButton, HomeValueButton } from "@/components/site-modals";
import { SilkShader } from "@/components/silk-shader";
import { getMyListings } from "@/lib/my-listings";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Selling your home in Edmonton",
  description: `How ${site.agentName}, REALTOR® with ${site.brokerage}, prices, markets and negotiates the sale of your home in Edmonton. Get an instant price range for your home.`,
};

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow =
  "flex items-center gap-3 font-heading text-xs font-medium tracking-[0.35em] uppercase";
const h2 = "text-balance font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl";
const btnGold =
  "btn-lift inline-flex min-h-14 items-center justify-center rounded-full bg-gold px-9 font-heading text-sm font-semibold tracking-[0.18em] text-navy uppercase shadow-[0_10px_30px_rgb(201_165_92/0.35)]";
const btnLine =
  "btn-lift inline-flex min-h-14 items-center justify-center rounded-full border border-white/45 px-8 font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase hover:bg-white/10";

const STEPS = [
  {
    title: "Walk-through and price",
    text: "I see your home in person, then price it from recent sales, the homes you'd compete with today, and your home's condition. You get the number and the reasoning behind it.",
  },
  {
    title: "Prepare to list",
    text: "We focus on the few fixes and touches that pay for themselves, and skip the ones that don't. Honest advice on what buyers will notice first.",
  },
  {
    title: "Market it properly",
    text: "Professional photos and video, MLS® and REALTOR.ca, social media and targeted outreach, so the right buyers see your home in its best light.",
  },
  {
    title: "Showings and feedback",
    text: "I handle the showings and pass on what buyers and their agents are saying, so we can adjust quickly if we need to.",
  },
  {
    title: "Offers and negotiation",
    text: "Calm, numbers-first negotiation. We compare offers on more than price: deposit, conditions and dates all matter.",
  },
  {
    title: "Conditions to closing",
    text: "I keep the inspection, financing and paperwork moving with the buyer's agent and your lawyer, right through to possession day.",
  },
];

const MARKETING = [
  [
    "Professional photography",
    "Bright, true-to-life photos that make buyers want to book a showing.",
  ],
  ["Video and reels", "Walk-through video and short reels for Instagram and TikTok."],
  ["MLS® and REALTOR.ca", "Your home in front of every agent and buyer searching Edmonton."],
  [
    "Neighbourhood outreach",
    "Letters and flyers to nearby homeowners, who often know the next buyer.",
  ],
  ["Clear updates", "You'll always know where things stand: showings, feedback and next steps."],
  ["Calm negotiation", "Straight numbers and steady negotiation on your behalf, never pressure."],
];

const FAQ = [
  {
    q: "What is my home worth?",
    a: "Start with the instant range on this page. It compares your home with similar homes for sale near you. For a real number, I'll walk through your home and put together a full pricing report, free and with no obligation.",
  },
  {
    q: "Do I need to renovate or stage before listing?",
    a: "Usually not much. Small fixes, a deep clean and decluttering often matter more than big projects. I'll tell you honestly which changes are worth the money for your home and which aren't.",
  },
  {
    q: "Can I buy my next home before I sell?",
    a: "Yes, with a plan. We can make your purchase conditional on your sale, line up the two possession dates, or talk to your lender about bridge financing. Book a call and we'll map out the right order.",
  },
  {
    q: "How long will it take to sell?",
    a: "It depends on your price, your area and the time of year. When we price your home, I'll show you how long similar homes are taking to sell right now, so you can plan your move.",
  },
];

export default function SellPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <Image
          src="/images/buy/edmonton-walterdale-bridge.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
          style={{ objectPosition: "50% 42%" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-navy/72 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/60 lg:to-navy/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-navy/80 to-transparent"
        />
        <div className={`${wrap} flex flex-col gap-7 pt-16 pb-20 sm:pt-20 lg:pt-24 lg:pb-28`}>
          <p className={`rise ${eyebrow} text-gold`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Selling in Edmonton
          </p>
          <h1 className="rise max-w-3xl text-balance font-heading text-[2.6rem] leading-[1.05] font-light tracking-[-0.02em] sm:text-6xl xl:text-[5.25rem]">
            Price it right.
            <br />
            <span className="font-medium text-gold">Sell it well.</span>
          </h1>
          <p className="rise-2 max-w-xl text-lg leading-8 text-white/85 sm:text-xl">
            A clear price, strong marketing and calm negotiation, from the first walk-through to
            possession day.
          </p>
          <div className="rise-2 flex flex-col gap-3 sm:flex-row">
            <HomeValueButton className={btnGold}>What&apos;s my home worth?</HomeValueButton>
            <BookCallButton topic="selling" className={btnLine}>
              Book a call
            </BookCallButton>
          </div>
          <div className="rise-3 mt-2 flex items-center gap-3">
            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-gold">
              <Image
                src="/images/adnan-shaben.jpg"
                alt="Adnan Shaben"
                fill
                sizes="48px"
                className="object-cover object-top"
              />
            </span>
            <p className="text-sm leading-5 text-white/85">
              <span className="block font-heading font-bold text-white">
                Adnan Shaben, REALTOR®
              </span>
              {site.brokerage} · Licensed since 2021
            </p>
          </div>
        </div>
      </section>

      {/* Your number */}
      <section className={`${wrap} py-20 sm:py-28`}>
        <div className="grid items-center gap-10 rounded-[2rem] bg-white p-6 shadow-[0_24px_60px_rgb(20_40_75/0.10)] ring-1 ring-navy/5 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:p-14">
          <div className="flex flex-col gap-5">
            <p className={`${eyebrow} text-muted`}>
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              Start with your number
            </p>
            <h2 className={h2}>
              What&apos;s your home <span className="font-medium">worth today?</span>
            </h2>
            <p className="max-w-2xl text-lg leading-8 text-ink/80">
              Tell me about your home and get an instant price range, based on similar homes for
              sale near you. Then, if you&apos;d like, I&apos;ll walk through it and put together a
              full pricing report. Free, and no obligation.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <HomeValueButton className="btn-lift inline-flex min-h-14 w-full items-center justify-center rounded-full bg-navy px-9 font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase lg:w-auto">
              Get my instant range
            </HomeValueButton>
            <p className="text-sm text-muted">Takes about 30 seconds.</p>
          </div>
        </div>
      </section>

      {/* How I sell */}
      <section id="process" className="scroll-mt-24 bg-mist/60">
        <div className={`${wrap} py-20 sm:py-28`}>
          <p className={`${eyebrow} text-muted`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            How I sell your home
          </p>
          <h2 className={`mt-4 mb-12 ${h2}`}>
            Six steps, <span className="font-medium">one clear plan.</span>
          </h2>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="lift flex flex-col gap-4 rounded-[1.75rem] bg-white p-7 shadow-[0_14px_40px_rgb(20_40_75/0.06)] ring-1 ring-navy/5 sm:p-8"
              >
                <span className="font-heading text-5xl font-extralight text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-heading text-xl font-medium text-navy">{s.title}</h3>
                <p className="text-base leading-7 text-ink/80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Marketing */}
      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.45} />
        <div className={`${wrap} relative py-20 sm:py-28`}>
          <p className={`${eyebrow} text-gold`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Your marketing
          </p>
          <h2 className="mt-4 mb-12 max-w-3xl text-balance font-heading text-4xl font-light tracking-[-0.01em] sm:text-5xl">
            Your home, shown <span className="font-medium text-gold">at its best.</span>
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {MARKETING.map(([title, text]) => (
              <li
                key={title}
                className="flex flex-col gap-2 bg-navy/70 p-7 backdrop-blur-xl sm:p-8"
              >
                <span className="h-px w-8 bg-gold" aria-hidden="true" />
                <h3 className="mt-2 font-heading text-lg font-medium">{title}</h3>
                <p className="text-base leading-7 text-white/75">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recently sold */}
      <Suspense fallback={null}>
        <RecentlySold />
      </Suspense>

      {/* FAQ + form */}
      <section className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr]`}>
        <div>
          <p className={`${eyebrow} text-muted`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Common questions
          </p>
          <h2 className={`mt-4 mb-8 ${h2}`}>
            Good to <span className="font-medium">know</span>
          </h2>
          <div className="grid gap-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-3xl border border-line bg-white px-6 py-5 transition open:shadow-[0_14px_40px_rgb(20_40_75/0.08)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-medium text-navy">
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
              <h2 className="font-heading text-2xl font-light text-navy">
                Request a <span className="font-medium">pricing report</span>
              </h2>
              <p className="text-sm text-muted">Every request comes straight to me.</p>
            </div>
          </div>
          <p className="mt-4 mb-4 text-base leading-7 text-ink/80">
            Share your address and I&apos;ll prepare a full report on what your home could sell for.
            Free, with no obligation.
          </p>
          <LeadForm
            type="valuation"
            legend="Pricing report request"
            submitLabel="Request my report"
            showAddress
            showMessage={false}
          />
        </div>
      </section>

      {/* Closing call to action */}
      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.6} />
        <div
          className={`${wrap} relative flex flex-col items-center gap-6 py-20 text-center sm:py-24`}
        >
          <h2 className="max-w-3xl text-balance font-heading text-4xl leading-tight font-light tracking-[-0.01em] sm:text-5xl">
            Thinking of selling?{" "}
            <span className="font-medium text-gold">Let&apos;s talk numbers.</span>
          </h2>
          <p className="max-w-xl text-lg leading-8 text-white/80">
            A quick 15-minute call. No pressure and no obligation, just a clear plan.
          </p>
          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <BookCallButton topic="selling" className={btnGold}>
              Book a call
            </BookCallButton>
            <HomeValueButton className={btnLine}>What&apos;s my home worth?</HomeValueButton>
          </div>
        </div>
      </section>
    </>
  );
}

async function RecentlySold() {
  let sold: Awaited<ReturnType<typeof getMyListings>>["sold"] = [];
  try {
    ({ sold } = await getMyListings());
  } catch (error) {
    unstable_rethrow(error);
  }
  if (sold.length === 0) return null;
  return (
    <section className={`${wrap} pt-20 sm:pt-28`}>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={`${eyebrow} text-muted`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Track record
          </p>
          <h2 className={`mt-4 ${h2}`}>
            Recently <span className="font-medium">sold</span>
          </h2>
        </div>
        <Link
          href="/homes"
          className="inline-flex min-h-11 items-center font-heading text-sm font-semibold tracking-[0.16em] text-navy uppercase underline decoration-gold decoration-2 underline-offset-8"
        >
          See all listings →
        </Link>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sold.slice(0, 3).map((card) => (
          <li key={card.id} className="lift rounded-[1.75rem]">
            <MyListingCard card={card} />
          </li>
        ))}
      </ul>
    </section>
  );
}
