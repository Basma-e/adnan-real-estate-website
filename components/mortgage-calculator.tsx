"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";

// Canadian mortgage calculator.
// - Interest compounds semi-annually (how Canadian fixed-rate mortgages work).
// - Minimum down payment: 5% of the first $500,000, 10% of the part above it, 20% at $1.5M+.
// - Under 20% down needs default insurance (CMHC premium, added to the mortgage).

const DOWN_OPTIONS = [5, 10, 15, 20] as const;
const AMORTIZATION = [25, 30] as const;

export function minimumDown(price: number) {
  if (price >= 1_500_000) return price * 0.2;
  if (price <= 500_000) return price * 0.05;
  return 25_000 + (price - 500_000) * 0.1;
}

function insurancePremium(ratio: number) {
  if (ratio >= 0.2) return 0;
  if (ratio >= 0.15) return 0.028;
  if (ratio >= 0.1) return 0.031;
  return 0.04;
}

export function canadianMortgage(price: number, downPercent: number, rate: number, years: number) {
  const down = Math.max((price * downPercent) / 100, minimumDown(price));
  const ratio = price > 0 ? down / price : 0;
  const premium = insurancePremium(ratio);
  // Insured 30-year mortgages carry an extra 0.20% premium.
  const cmhc = (price - down) * (premium > 0 && years > 25 ? premium + 0.002 : premium);
  const loan = price - down + cmhc;
  const monthlyRate = Math.pow(1 + Math.max(rate, 0) / 200, 1 / 6) - 1;
  const months = years * 12;
  const monthly =
    monthlyRate > 0
      ? (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
      : loan / months;
  return { down, cmhc, loan, monthly, raisedToMinimum: down > (price * downPercent) / 100 + 1 };
}

const chip =
  "min-h-11 rounded-full border-[1.5px] border-navy px-4 font-heading text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export function MortgageCalculator({ initialPrice = 450000 }: { initialPrice?: number }) {
  const [price, setPrice] = useState(initialPrice);
  const [down, setDown] = useState<number>(10);
  const [rate, setRate] = useState("4.5");
  const [years, setYears] = useState<number>(25);
  const [send, setSend] = useState<"closed" | "open" | "sending" | "sent">("closed");
  const [error, setError] = useState("");

  const result = useMemo(
    () => canadianMortgage(price, down, Number(rate) || 0, years),
    [price, down, rate, years],
  );

  const note = result.raisedToMinimum
    ? `At this price, Canada's minimum down payment is ${formatPrice(minimumDown(price))}.`
    : result.cmhc > 0
      ? "Under 20% down needs mortgage default insurance (added to your mortgage)."
      : "No mortgage insurance needed at 20% down or more.";

  async function sendNumbers(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSend("sending");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "buyer",
          name: form.get("name"),
          email: form.get("email"),
          company: form.get("company") ?? "",
          message: `Mortgage calculator: ${formatPrice(price)} home, ${down}% down (${formatPrice(result.down)}), ${rate}% over ${years} years. Estimated ${formatPrice(result.monthly)}/month, mortgage ${formatPrice(result.loan)}.`,
        }),
      });
      if (!response.ok) throw new Error();
      setSend("sent");
    } catch {
      setError("That didn't go through. Please try again, or call or text me.");
      setSend("open");
    }
  }

  return (
    <div className="grid gap-8 rounded-[2rem] bg-white p-5 shadow-[0_14px_40px_rgb(20_40_75/0.07)] sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-12">
      <div className="min-w-0">
        <label
          htmlFor="calc-price"
          className="flex items-baseline justify-between gap-4 font-heading font-bold text-navy"
        >
          <span className="text-sm">Home price</span>
          <span className="text-2xl font-extrabold tracking-tight">{formatPrice(price)}</span>
        </label>
        <input
          id="calc-price"
          type="range"
          min={150000}
          max={2000000}
          step={5000}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="mt-3 h-11 w-full cursor-pointer"
        />
        <fieldset className="mt-6 min-w-0">
          <legend className="font-heading text-sm font-bold text-navy">Down payment</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {DOWN_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={down === value}
                onClick={() => setDown(value)}
                className={`${chip} ${down === value ? "bg-navy text-white" : "text-navy hover:bg-mist"}`}
              >
                {value}%
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{note}</p>
        </fieldset>
        <div className="mt-6 flex flex-wrap items-end gap-6">
          <label className="font-heading text-sm font-bold text-navy">
            Interest rate (%)
            <input
              type="number"
              inputMode="decimal"
              step="0.05"
              min="0"
              max="20"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="mt-2 block w-28 rounded-2xl border border-line bg-white px-4 py-3 text-base font-normal text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy"
            />
          </label>
          <fieldset className="min-w-0">
            <legend className="font-heading text-sm font-bold text-navy">Amortization</legend>
            <div className="mt-2 flex gap-2">
              {AMORTIZATION.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={years === value}
                  onClick={() => setYears(value)}
                  className={`${chip} ${years === value ? "bg-navy text-white" : "text-navy hover:bg-mist"}`}
                >
                  {value} years
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        {years === 30 ? (
          <p className="mt-3 text-sm leading-6 text-muted">
            30 years with under 20% down is mainly for first-time buyers and new builds. Ask me if
            you qualify.
          </p>
        ) : null}
      </div>

      <div
        className="flex min-w-0 flex-col gap-4 rounded-[1.75rem] bg-navy p-6 text-white sm:p-8"
        aria-live="polite"
      >
        <p className="font-heading text-xs font-bold tracking-[0.2em] text-white/80 uppercase">
          Estimated monthly payment
        </p>
        <p className="font-heading text-5xl font-extrabold tracking-tight">
          {formatPrice(result.monthly)}
        </p>
        <dl className="grid gap-2.5 border-t border-gold/50 pt-4 text-base">
          <div className="flex justify-between gap-4">
            <dt>Down payment</dt>
            <dd className="font-bold">{formatPrice(result.down)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Mortgage insurance</dt>
            <dd className="font-bold">{formatPrice(result.cmhc)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Total mortgage</dt>
            <dd className="font-bold">{formatPrice(result.loan)}</dd>
          </div>
        </dl>

        {send === "sent" ? (
          <p className="rounded-2xl bg-white/10 p-4 text-base leading-6">
            Got it! I&apos;ll email you these numbers with a few tips for getting pre-approved.
          </p>
        ) : send === "closed" ? (
          <button
            type="button"
            onClick={() => setSend("open")}
            className="btn-lift mt-1 min-h-12 rounded-full bg-gold px-5 font-heading text-sm font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Email me these numbers
          </button>
        ) : (
          <form onSubmit={sendNumbers} className="grid gap-3">
            <label className="text-sm font-semibold">
              Your name
              <input
                name="name"
                required
                minLength={2}
                autoComplete="name"
                className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-base text-ink"
              />
            </label>
            <label className="text-sm font-semibold">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-base text-ink"
              />
            </label>
            <div className="hidden" aria-hidden="true">
              <input name="company" tabIndex={-1} autoComplete="off" />
            </div>
            {error ? (
              <p role="alert" className="text-sm font-semibold text-red-200">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={send === "sending"}
              className="min-h-12 rounded-full bg-gold px-5 font-heading text-sm font-bold text-navy disabled:opacity-60"
            >
              {send === "sending" ? "Sending…" : "Send them to me"}
            </button>
          </form>
        )}
        <p className="text-xs leading-5 text-white/75">
          An estimate only, not a mortgage offer. Rates change, so I&apos;ll connect you with a
          lender for your exact numbers.
        </p>
      </div>
    </div>
  );
}
