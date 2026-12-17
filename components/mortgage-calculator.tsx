"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";

// Mortgage calculator built the way Canadian lenders and CMHC calculate:
// - Fixed-rate interest compounds semi-annually (Interest Act).
// - Minimum down payment: 5% of the first $500,000, 10% of the part above it, 20% at $1.5M+.
// - Under 20% down needs default insurance (CMHC premium, added to the mortgage);
//   insured 30-year amortizations add 0.20% to the premium.
// - Payment frequencies match what lenders offer, including accelerated payments.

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

/** Interest rate per payment for n payments a year, with semi-annual compounding. */
function periodRate(rate: number, perYear: number) {
  return Math.pow(1 + Math.max(rate, 0) / 200, 2 / perYear) - 1;
}

function level(loan: number, r: number, count: number) {
  return r > 0 ? (loan * r) / (1 - Math.pow(1 + r, -count)) : loan / count;
}

/** Down payment given as a percent of the price (raised to the legal minimum). */
export function canadianMortgage(price: number, downPercent: number, rate: number, years: number) {
  return mortgageFromDown(price, (price * downPercent) / 100, rate, years);
}

/** Down payment given in dollars (raised to the legal minimum). */
export function mortgageFromDown(price: number, downDollars: number, rate: number, years: number) {
  const down = Math.min(Math.max(downDollars, minimumDown(price)), price);
  const ratio = price > 0 ? down / price : 0;
  const premium = insurancePremium(ratio);
  const cmhc = (price - down) * (premium > 0 && years > 25 ? premium + 0.002 : premium);
  const loan = price - down + cmhc;
  const monthly = level(loan, periodRate(rate, 12), years * 12);
  return { down, cmhc, loan, monthly, raisedToMinimum: down > downDollars + 1 };
}

export const FREQUENCIES = [
  { id: "monthly", label: "Monthly", perYear: 12 },
  { id: "semi-monthly", label: "Twice a month", perYear: 24 },
  { id: "bi-weekly", label: "Every 2 weeks", perYear: 26 },
  { id: "accelerated-bi-weekly", label: "Every 2 weeks (accelerated)", perYear: 26 },
  { id: "weekly", label: "Weekly", perYear: 52 },
  { id: "accelerated-weekly", label: "Weekly (accelerated)", perYear: 52 },
] as const;

export type Frequency = (typeof FREQUENCIES)[number]["id"];

/** Payment per period plus the full payoff, simulated payment by payment. */
export function paymentPlan(loan: number, rate: number, years: number, frequency: Frequency) {
  const f = FREQUENCIES.find((x) => x.id === frequency) ?? FREQUENCIES[0];
  const monthly = level(loan, periodRate(rate, 12), years * 12);
  const r = periodRate(rate, f.perYear);
  const payment = frequency.startsWith("accelerated")
    ? monthly / (f.perYear === 26 ? 2 : 4)
    : level(loan, r, years * f.perYear);

  let balance = loan;
  let totalInterest = 0;
  let periods = 0;
  const yearly: { year: number; principal: number; interest: number; balance: number }[] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;
  const cap = years * f.perYear * 2;
  while (balance > 0.005 && periods < cap) {
    const interest = balance * r;
    const principal = Math.min(payment - interest, balance);
    if (principal <= 0) break;
    balance -= principal;
    totalInterest += interest;
    yearPrincipal += principal;
    yearInterest += interest;
    periods += 1;
    if (periods % f.perYear === 0 || balance <= 0.005) {
      yearly.push({
        year: Math.ceil(periods / f.perYear),
        principal: yearPrincipal,
        interest: yearInterest,
        balance: Math.max(balance, 0),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }
  return {
    payment,
    perYear: f.perYear,
    label: f.label,
    monthlyEquivalent: (payment * f.perYear) / 12,
    totalInterest,
    payoffYears: periods / f.perYear,
    yearly,
  };
}

const chip =
  "min-h-11 rounded-full border border-navy/25 px-4 font-heading text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
const field =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy";
const labelText = "font-heading text-sm font-bold text-navy";

function digits(value: string) {
  const n = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function MoneyInput({
  id,
  value,
  onChange,
  label,
}: {
  id: string;
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
      >
        $
      </span>
      <input
        id={id}
        aria-label={label}
        inputMode="numeric"
        value={value ? Math.round(value).toLocaleString("en-CA") : ""}
        onChange={(e) => onChange(digits(e.target.value))}
        className={`${field} pl-8`}
      />
    </div>
  );
}

export function MortgageCalculator({ initialPrice = 450000 }: { initialPrice?: number }) {
  const [price, setPrice] = useState(initialPrice);
  const [downDollars, setDownDollars] = useState(initialPrice * 0.1);
  const [rate, setRate] = useState("4.5");
  const [years, setYears] = useState<number>(25);
  const [frequency, setFrequency] = useState<Frequency>("monthly");
  const [tax, setTax] = useState(Math.round(initialPrice * 0.01));
  const [taxTouched, setTaxTouched] = useState(false);
  const [condo, setCondo] = useState(0);
  const [heat, setHeat] = useState(120);
  const [showYears, setShowYears] = useState(false);
  const [send, setSend] = useState<"closed" | "open" | "sending" | "sent">("closed");
  const [error, setError] = useState("");

  const m = useMemo(
    () => mortgageFromDown(price, downDollars, Number(rate) || 0, years),
    [price, downDollars, rate, years],
  );
  const plan = useMemo(
    () => paymentPlan(m.loan, Number(rate) || 0, years, frequency),
    [m.loan, rate, years, frequency],
  );
  const housing = plan.monthlyEquivalent + tax / 12 + condo + heat;
  const downPercent = price > 0 ? (m.down / price) * 100 : 0;

  function changePrice(next: number) {
    const keepPercent = price > 0 ? downDollars / price : 0.1;
    setPrice(next);
    setDownDollars(Math.round(next * keepPercent));
    if (!taxTouched) setTax(Math.round(next * 0.01));
  }

  const note = m.raisedToMinimum
    ? `The minimum down payment at this price is ${formatPrice(minimumDown(price))}.`
    : m.cmhc > 0
      ? "Under 20% down, mortgage insurance is added to your mortgage."
      : "20% down or more: no mortgage insurance.";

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
          message: `Mortgage calculator: ${formatPrice(price)} home, ${formatPrice(m.down)} down (${downPercent.toFixed(1)}%), ${rate}% over ${years} years, ${plan.label.toLowerCase()}. Payment ${formatPrice(plan.payment)}, mortgage ${formatPrice(m.loan)}, about ${formatPrice(housing)}/month with tax, fees and heat.`,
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
    <div className="grid gap-8 rounded-[2rem] bg-white p-5 shadow-[0_24px_60px_rgb(20_40_75/0.10)] ring-1 ring-navy/5 sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-12">
      <div className="grid min-w-0 content-start gap-7">
        {/* Price */}
        <div>
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="calc-price-text" className={labelText}>
              Home price
            </label>
            <div className="w-44">
              <MoneyInput
                id="calc-price-text"
                label="Home price"
                value={price}
                onChange={(n) => changePrice(Math.min(n, 10_000_000))}
              />
            </div>
          </div>
          <input
            aria-label="Home price slider"
            type="range"
            min={150000}
            max={2000000}
            step={5000}
            value={Math.min(Math.max(price, 150000), 2000000)}
            onChange={(e) => changePrice(Number(e.target.value))}
            className="mt-3 h-11 w-full cursor-pointer"
          />
        </div>

        {/* Down payment */}
        <div>
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="calc-down-text" className={labelText}>
              Down payment{" "}
              <span className="font-normal text-muted">· {downPercent.toFixed(1)}%</span>
            </label>
            <div className="w-44">
              <MoneyInput
                id="calc-down-text"
                label="Down payment"
                value={downDollars}
                onChange={setDownDollars}
              />
            </div>
          </div>
          <input
            aria-label="Down payment slider"
            type="range"
            min={5}
            max={50}
            step={0.5}
            value={Math.min(Math.max(downPercent, 5), 50)}
            onChange={(e) => setDownDollars(Math.round((price * Number(e.target.value)) / 100))}
            className="mt-3 h-11 w-full cursor-pointer"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {[5, 10, 15, 20].map((p) => {
              const on = Math.abs(downPercent - p) < 0.05;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setDownDollars(Math.round((price * p) / 100))}
                  className={`${chip} ${on ? "border-navy bg-navy text-white" : "text-navy hover:bg-mist"}`}
                >
                  {p}%
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{note}</p>
        </div>

        {/* Rate, amortization, frequency */}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelText}>
            Interest rate (%)
            <input
              type="number"
              inputMode="decimal"
              step="0.05"
              min="0"
              max="20"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className={`${field} mt-2 font-normal`}
            />
          </label>
          <label className={labelText}>
            Payment schedule
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
              className={`${field} mt-2 cursor-pointer font-normal`}
            >
              {FREQUENCIES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="min-w-0">
          <legend className={labelText}>Amortization</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[15, 20, 25, 30].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={years === value}
                onClick={() => setYears(value)}
                className={`${chip} ${years === value ? "border-navy bg-navy text-white" : "text-navy hover:bg-mist"}`}
              >
                {value} years
              </button>
            ))}
          </div>
          {years === 30 && m.cmhc > 0 ? (
            <p className="mt-3 text-sm leading-6 text-muted">
              30 years with under 20% down is for first-time buyers and new builds. Ask me if you
              qualify.
            </p>
          ) : null}
        </fieldset>

        {/* Monthly costs */}
        <div className="rounded-3xl bg-mist/70 p-5">
          <p className={labelText}>Your other monthly costs</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <label className="text-sm text-muted">
              Property tax / year
              <div className="mt-1">
                <MoneyInput
                  id="calc-tax"
                  label="Property tax per year"
                  value={tax}
                  onChange={(n) => {
                    setTaxTouched(true);
                    setTax(n);
                  }}
                />
              </div>
            </label>
            <label className="text-sm text-muted">
              Condo fees / month
              <div className="mt-1">
                <MoneyInput
                  id="calc-condo"
                  label="Condo fees per month"
                  value={condo}
                  onChange={setCondo}
                />
              </div>
            </label>
            <label className="text-sm text-muted">
              Heat / month
              <div className="mt-1">
                <MoneyInput
                  id="calc-heat"
                  label="Heating per month"
                  value={heat}
                  onChange={setHeat}
                />
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Results */}
      <div
        className="relative flex min-w-0 flex-col gap-4 self-start overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white sm:p-8 lg:sticky lg:top-28"
        aria-live="polite"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gold/25 blur-3xl"
        />
        <p className="relative font-heading text-xs font-bold tracking-[0.2em] text-gold uppercase">
          Your mortgage payment · {plan.label.toLowerCase()}
        </p>
        <p className="relative font-heading text-5xl font-extrabold tracking-tight sm:text-6xl">
          {formatPrice(plan.payment)}
        </p>
        <p className="relative -mt-1 text-base text-white/80">
          About <span className="font-bold text-white">{formatPrice(housing)}</span> a month all in,
          with tax, fees and heat
        </p>
        <dl className="relative grid gap-2.5 border-t border-gold/40 pt-4 text-base">
          {[
            ["Down payment", formatPrice(m.down)],
            ["Mortgage insurance", formatPrice(m.cmhc)],
            ["Total mortgage", formatPrice(m.loan)],
            ["Total interest", formatPrice(plan.totalInterest)],
            ["Paid off in", `${plan.payoffYears.toFixed(1).replace(/\.0$/, "")} years`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-white/85">{k}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        {frequency.startsWith("accelerated") ? (
          <p className="relative rounded-2xl bg-white/10 p-3 text-sm leading-6">
            Accelerated payments save you{" "}
            <span className="font-bold text-gold">
              {formatPrice(
                paymentPlan(m.loan, Number(rate) || 0, years, "monthly").totalInterest -
                  plan.totalInterest,
              )}
            </span>{" "}
            in interest and finish {(years - plan.payoffYears).toFixed(1)} years early.
          </p>
        ) : null}

        <button
          type="button"
          aria-expanded={showYears}
          onClick={() => setShowYears(!showYears)}
          className="relative min-h-11 rounded-full border border-white/30 px-5 font-heading text-sm font-bold hover:bg-white/10"
        >
          {showYears ? "Hide" : "See"} year-by-year balance
        </button>
        {showYears ? (
          <div className="relative max-h-72 overflow-auto rounded-2xl bg-white/5">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-navy text-white/70">
                <tr>
                  <th className="px-3 py-2 font-semibold">Year</th>
                  <th className="px-3 py-2 font-semibold">Principal</th>
                  <th className="px-3 py-2 font-semibold">Interest</th>
                  <th className="px-3 py-2 font-semibold">Left owing</th>
                </tr>
              </thead>
              <tbody>
                {plan.yearly.map((y) => (
                  <tr key={y.year} className="border-t border-white/10">
                    <td className="px-3 py-1.5">{y.year}</td>
                    <td className="px-3 py-1.5">{formatPrice(y.principal)}</td>
                    <td className="px-3 py-1.5">{formatPrice(y.interest)}</td>
                    <td className="px-3 py-1.5 font-bold">{formatPrice(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {send === "sent" ? (
          <p className="relative rounded-2xl bg-white/10 p-4 text-base leading-6">
            Got it! I&apos;ll email you these numbers with a few tips for getting pre-approved.
          </p>
        ) : send === "closed" ? (
          <button
            type="button"
            onClick={() => setSend("open")}
            className="btn-lift relative mt-1 min-h-12 rounded-full bg-gold px-5 font-heading text-sm font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Email me these numbers
          </button>
        ) : (
          <form onSubmit={sendNumbers} className="relative grid gap-3">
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
        <p className="relative text-xs leading-5 text-white/70">
          Calculated the way lenders do: interest compounded twice a year, with mortgage insurance
          premiums. An estimate, not a mortgage offer. Property tax starts at about 1% of the price;
          change it to the home&apos;s real amount.
        </p>
      </div>
    </div>
  );
}
