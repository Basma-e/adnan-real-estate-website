import Image from "next/image";
import Link from "next/link";
import { HomeSearch } from "@/components/home/home-search";
import { BookCallButton, HomeValueButton, ScrollInvite } from "@/components/site-modals";
import { SilkShader } from "@/components/silk-shader";
import { site } from "@/lib/site";

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow =
  "flex items-center gap-3 font-heading text-xs font-medium tracking-[0.35em] uppercase";

const PATHS = [
  {
    href: "/homes",
    title: "Listings",
    text: "Search every home for sale in Edmonton and area, updated daily.",
    photo: "/images/buy/edmonton-victoria-park-winter.jpg",
    alt: "Edmonton's river valley and downtown in winter",
  },
  {
    href: "/buy",
    title: "Buy",
    text: "Seven clear steps from your first call to your keys.",
    photo: "/images/buy/keys-handover.jpg",
    alt: "Keys to a new home being handed over",
  },
  {
    href: "/sell",
    title: "Sell",
    text: "Know what your home is worth, then sell it with a plan.",
    photo: "/images/buy/edmonton-walterdale-bridge.jpg",
    alt: "Walterdale Bridge and downtown Edmonton",
  },
  {
    href: "/areas",
    title: "Communities",
    text: "Find the Edmonton neighbourhood that fits your life.",
    photo: "/images/buy/edmonton-river-valley-autumn.jpg",
    alt: "Edmonton river valley in the fall",
  },
];

export default function HomePage() {
  return (
    <>
      <ScrollInvite />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <Image
          src="/images/buy/edmonton-skyline-sunset.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
          style={{ objectPosition: "60% 60%" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-navy/70 md:bg-transparent md:bg-gradient-to-r md:from-navy/95 md:via-navy/70 md:to-navy/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-navy/90 to-transparent"
        />
        <div
          className={`${wrap} flex min-h-[calc(100svh_-_4.5rem)] flex-col justify-center gap-8 py-14 sm:py-20`}
        >
          <div className="flex max-w-3xl flex-col gap-6">
            <p className={`rise ${eyebrow} text-gold`}>
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              Edmonton real estate
            </p>
            <h1 className="rise text-balance font-heading text-[2.75rem] leading-[1.02] font-light tracking-[-0.02em] sm:text-6xl xl:text-[5.25rem]">
              Refined guidance.
              <br />
              <span className="font-medium text-gold">Honest numbers.</span>
            </h1>
            <p className="rise-2 max-w-xl text-lg leading-8 text-white/85 sm:text-xl">
              Thoughtful representation for buyers and sellers across Edmonton and the surrounding
              area.
            </p>
            <div className="rise-2 flex flex-col gap-3 sm:flex-row">
              <BookCallButton className="btn-lift min-h-14 rounded-full bg-gold px-9 font-heading text-sm font-semibold tracking-[0.18em] uppercase text-navy shadow-[0_10px_30px_rgb(201_165_92/0.35)]">
                Book a call
              </BookCallButton>
              <HomeValueButton className="btn-lift min-h-14 rounded-full border border-white/45 px-8 font-heading text-sm font-semibold tracking-[0.18em] uppercase text-white hover:bg-white/10">
                What&apos;s my home worth?
              </HomeValueButton>
            </div>
          </div>

          <div className="rise-3 grid max-w-4xl gap-5">
            <HomeSearch />
            <div className="flex items-center gap-3">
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
        </div>
      </section>

      {/* About me, short */}
      <section
        className={`${wrap} grid items-center gap-10 py-20 sm:py-28 md:grid-cols-[16rem_1fr] lg:grid-cols-[20rem_1fr] lg:gap-16`}
      >
        <div className="relative mx-auto aspect-[4/5] w-56 overflow-hidden rounded-[2rem] shadow-[0_24px_60px_rgb(20_40_75/0.16)] ring-1 ring-gold/40 sm:w-64 md:w-full">
          <Image
            src="/images/adnan-shaben.jpg"
            alt="Adnan Shaben, REALTOR® at Sable Realty"
            fill
            sizes="(min-width: 1024px) 20rem, 16rem"
            className="object-cover object-top"
          />
        </div>
        <div className="flex max-w-2xl flex-col gap-5">
          <p className={`${eyebrow} text-muted`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            About Adnan
          </p>
          <h2 className="text-balance font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl">
            A REALTOR® who treats your move <span className="font-medium">like his own.</span>
          </h2>
          <p className="text-lg leading-8 text-ink/80">
            Real estate is one of the biggest financial decisions you&apos;ll make. It deserves
            careful guidance and honest numbers, on either side of the table.
          </p>
          <p className="text-lg leading-8 text-ink/80">
            I&apos;m Adnan Shaben, a licensed REALTOR® with {site.brokerage} since 2021, with a
            Bachelor of Commerce in Marketing and Finance. I bring a disciplined, numbers-first
            approach to every transaction, and my clients know me for two things: I care, and
            I&apos;m honest.
          </p>
          <p className="text-lg leading-8 text-ink/80">
            You&apos;ll get straight answers, a calm plan and careful negotiation on your behalf,
            from the first conversation to closing day.
          </p>
          <ul className="flex flex-wrap gap-2">
            {["Licensed since 2021", "B.Com · Marketing & Finance"].map((fact) => (
              <li
                key={fact}
                className="rounded-full border border-gold/50 bg-white px-4 py-2 font-heading text-xs font-semibold tracking-[0.12em] text-navy uppercase"
              >
                {fact}
              </li>
            ))}
          </ul>
          <Link
            href="/about"
            className="inline-flex min-h-11 w-fit items-center font-heading text-base font-bold text-navy underline decoration-gold decoration-2 underline-offset-8"
          >
            More about me →
          </Link>
        </div>
      </section>

      {/* How can I help? */}
      <section className="bg-mist/60">
        <div className={`${wrap} py-20 sm:py-28`}>
          <p className={`${eyebrow} text-muted`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            How can I help?
          </p>
          <h2 className="mt-4 mb-10 text-balance font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl">
            Wherever you are in your move, start here.
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PATHS.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="group lift relative isolate flex aspect-[5/4] flex-col justify-end overflow-hidden rounded-[1.75rem] text-white shadow-[0_24px_60px_rgb(20_40_75/0.12)] sm:aspect-[3/4]"
                >
                  <Image
                    src={p.photo}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="-z-10 object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/45 to-navy/5"
                  />
                  <span className="flex flex-col gap-2 p-6">
                    <span className="flex items-center justify-between font-heading text-2xl font-normal">
                      {p.title}
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/70 text-gold transition group-hover:bg-gold group-hover:text-navy"
                      >
                        →
                      </span>
                    </span>
                    <span className="text-base leading-6 text-white/85">{p.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.6} />
        <div
          className={`${wrap} relative flex flex-col items-center gap-6 py-20 text-center sm:py-24`}
        >
          <h2 className="max-w-3xl text-balance font-heading text-4xl leading-tight font-light tracking-[-0.01em] sm:text-5xl">
            Let&apos;s talk about your <span className="font-medium text-gold">next move.</span>
          </h2>
          <p className="max-w-xl text-lg leading-8 text-white/80">
            A quick 15-minute call. No pressure and no obligation, just a clear plan and honest
            answers.
          </p>
          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <BookCallButton className="btn-lift min-h-14 rounded-full bg-gold px-10 font-heading text-sm font-semibold tracking-[0.18em] uppercase text-navy shadow-[0_10px_30px_rgb(201_165_92/0.35)]">
              Book a call
            </BookCallButton>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/45 px-8 font-heading text-sm font-semibold tracking-[0.18em] uppercase text-white hover:bg-white/10"
            >
              Call or text {site.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
