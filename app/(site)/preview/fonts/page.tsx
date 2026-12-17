import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import Image from "next/image";

// Temporary page to compare three type directions. Not linked anywhere; removed before launch.

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Font preview",
  robots: { index: false, follow: false },
};

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";

const BIO = [
  "Real estate is one of the biggest financial decisions you'll make. It deserves careful guidance and honest numbers, on either side of the table.",
  "I'm Adnan Shaben, a licensed REALTOR® with Sable Realty since 2021, with a Bachelor of Commerce in Marketing and Finance. I bring a disciplined, numbers-first approach to every transaction, and my clients know me for two things: I care, and I'm honest.",
  "You'll get straight answers, a calm plan and careful negotiation on your behalf, from the first conversation to closing day.",
];

type Variant = {
  id: string;
  name: string;
  note: string;
  h1: React.ReactNode;
  h2: React.ReactNode;
  eyebrow: string;
};

const VARIANTS: Variant[] = [
  {
    id: "1",
    name: "Option 1 · Refined Montserrat",
    note: "Montserrat in a light weight for headlines, Lato for text. Modern and young.",
    eyebrow: "font-heading font-medium tracking-[0.35em]",
    h1: (
      <h1 className="font-heading text-[2.6rem] leading-[1.05] font-light tracking-[-0.02em] sm:text-6xl xl:text-7xl">
        Refined guidance.
        <br />
        <span className="font-medium text-gold">Honest numbers.</span>
      </h1>
    ),
    h2: (
      <h2 className="font-heading text-3xl font-light tracking-tight text-navy sm:text-4xl">
        A REALTOR® who treats your move <span className="font-medium">like his own.</span>
      </h2>
    ),
  },
  {
    id: "2",
    name: "Option 2 · Marcellus + Montserrat",
    note: "Marcellus (your logo font) for headlines, Montserrat for small labels and buttons, Lato for text. Classic and elegant.",
    eyebrow: "font-heading font-semibold tracking-[0.35em]",
    h1: (
      <h1 className="font-display text-[2.7rem] leading-[1.08] sm:text-6xl xl:text-[4.75rem]">
        Refined guidance.
        <br />
        <span className="text-gold">Honest numbers.</span>
      </h1>
    ),
    h2: (
      <h2 className="font-display text-3xl text-navy sm:text-[2.6rem] sm:leading-tight">
        A REALTOR® who treats your move like his own.
      </h2>
    ),
  },
  {
    id: "3",
    name: "Option 3 · Luxury serif",
    note: "A tall classic serif with gold italics, plus Montserrat labels. The most traditional luxury look.",
    eyebrow: "font-heading font-semibold tracking-[0.35em]",
    h1: (
      <h1
        className={`${cormorant.className} text-5xl leading-[1.02] font-medium sm:text-7xl xl:text-[6rem]`}
      >
        Refined guidance.
        <br />
        <span className="text-gold italic">Honest numbers.</span>
      </h1>
    ),
    h2: (
      <h2 className={`${cormorant.className} text-4xl font-medium text-navy sm:text-5xl`}>
        A REALTOR® who treats your move <span className="italic">like his own.</span>
      </h2>
    ),
  },
];

export default function FontPreview() {
  return (
    <>
      {VARIANTS.map((v) => (
        <div key={v.id} id={`option-${v.id}`} className="border-b-8 border-gold/40">
          <div className={`${wrap} py-4`}>
            <p className="font-heading text-sm font-bold text-navy">{v.name}</p>
            <p className="text-sm text-muted">{v.note}</p>
          </div>
          <section className="relative isolate overflow-hidden bg-navy text-white">
            <Image
              src="/images/buy/edmonton-skyline-sunset.jpg"
              alt=""
              fill
              sizes="100vw"
              className="-z-10 object-cover"
              style={{ objectPosition: "60% 60%" }}
            />
            <div className="absolute inset-0 -z-10 bg-navy/70 md:bg-transparent md:bg-gradient-to-r md:from-navy/95 md:via-navy/70 md:to-navy/15" />
            <div className={`${wrap} flex flex-col gap-6 py-20 sm:py-24`}>
              <p className={`flex items-center gap-3 text-xs text-gold uppercase ${v.eyebrow}`}>
                <span className="h-px w-10 bg-gold" aria-hidden="true" />
                Edmonton real estate
              </p>
              {v.h1}
              <p className="max-w-xl text-lg leading-8 text-white/85">
                Thoughtful representation for buyers and sellers across Edmonton and the surrounding
                area.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <span className="inline-flex min-h-14 items-center justify-center rounded-full bg-gold px-9 font-heading text-sm font-semibold tracking-[0.18em] text-navy uppercase">
                  Book a call
                </span>
                <span className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/45 px-8 font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase">
                  What&apos;s my home worth?
                </span>
              </div>
            </div>
          </section>
          <section
            className={`${wrap} grid items-center gap-10 py-16 md:grid-cols-[16rem_1fr] lg:grid-cols-[18rem_1fr] lg:gap-16`}
          >
            <div className="relative mx-auto aspect-[4/5] w-56 overflow-hidden rounded-[2rem] ring-1 ring-gold/40 md:w-full">
              <Image
                src="/images/adnan-shaben.jpg"
                alt=""
                fill
                sizes="18rem"
                className="object-cover object-top"
              />
            </div>
            <div className="flex max-w-2xl flex-col gap-5">
              <p className={`flex items-center gap-3 text-xs text-muted uppercase ${v.eyebrow}`}>
                <span className="h-px w-10 bg-gold" aria-hidden="true" />
                About Adnan
              </p>
              {v.h2}
              {BIO.map((para) => (
                <p key={para.slice(0, 12)} className="text-lg leading-8 text-ink/80">
                  {para}
                </p>
              ))}
              <ul className="flex flex-wrap gap-2">
                {["Licensed since 2021", "B.Com · Marketing & Finance"].map((f) => (
                  <li
                    key={f}
                    className="rounded-full border border-gold/50 bg-white px-4 py-2 font-heading text-xs font-semibold tracking-[0.12em] text-navy uppercase"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      ))}
    </>
  );
}
