"use client";

import { useMemo, useState } from "react";
import {
  canadianMortgage,
  minimumDown,
  MortgageCalculator,
} from "@/components/mortgage-calculator";
import { BookCallButton } from "@/components/site-modals";
import { formatPrice } from "@/lib/format";

// Three calculators in one card: monthly payment, how much you can afford, and cash to close.

const TABS = [
  { id: "payment", label: "Monthly payment" },
  { id: "afford", label: "What can I afford?" },
  { id: "cash", label: "Cash to close" },
] as const;

type Tab = (typeof TABS)[number]["id"];

const input =
  "mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy";
const label = "font-heading text-sm font-bold text-navy";

function money(value: string) {
  const n = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function CalculatorSuite() {
  const [tab, setTab] = useState<Tab>("payment");
  return (
    <div>
      <div
        role="tablist"
        aria-label="Calculators"
        className="mb-8 inline-flex max-w-full flex-wrap gap-1 rounded-full bg-white p-1.5 shadow-[0_8px_24px_rgb(20_40_75/0.08)] ring-1 ring-navy/5"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-11 rounded-full px-5 font-heading text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              tab === t.id ? "bg-navy text-white shadow-md" : "text-navy hover:bg-mist"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div key={tab} className="modal-step">
        {tab === "payment" ? (
          <MortgageCalculator />
        ) : tab === "afford" ? (
          <Affordability />
        ) : (
          <CashToClose />
        )}
      </div>
    </div>
  );
}

/* ---------- What can I afford? ---------- */

// Lenders cap housing costs at 39% of gross income and all debts at 44% (insured mortgages),
// using the stress-test rate: the higher of 5.25% or your rate + 2%.
function Affordability() {
  const [income, setIncome] = useState("110000");
  const [debts, setDebts] = useState("400");
  const [down, setDown] = useState("40000");
  const [rate, setRate] = useState("4.5");

  const result = useMemo(() => {
    const yearly = money(income);
    const monthlyDebts = money(debts);
    const cash = money(down);
    const contract = Number(rate) || 0;
    const qualifying = Math.max(contract + 2, 5.25);
    const heat = 100;
    const fits = (price: number) => {
      if (cash < minimumDown(price) || cash > price) return false;
      const housing =
        canadianMortgage(price, (cash / price) * 100, qualifying, 25).monthly +
        (price * 0.01) / 12 +
        heat;
      return housing <= (yearly * 0.39) / 12 && housing + monthlyDebts <= (yearly * 0.44) / 12;
    };
    let low = 0;
    let high = 3_000_000;
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      if (fits(mid)) low = mid;
      else high = mid;
    }
    const price = Math.floor(low / 5000) * 5000;
    const actual = price > 0 ? canadianMortgage(price, (cash / price) * 100, contract, 25) : null;
    return { price, qualifying, actual };
  }, [income, debts, down, rate]);

  return (
    <div className="grid gap-8 rounded-[2rem] bg-white p-5 shadow-[0_24px_60px_rgb(20_40_75/0.10)] ring-1 ring-navy/5 sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-12">
      <div className="grid min-w-0 gap-5 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>
          Household income, before tax (per year)
          <input
            inputMode="numeric"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            className={input}
          />
        </label>
        <label className={label}>
          Monthly debt payments
          <input
            inputMode="numeric"
            value={debts}
            onChange={(e) => setDebts(e.target.value)}
            className={input}
          />
          <span className="mt-1 block text-xs font-normal text-muted">
            Car, student loan, credit card minimums
          </span>
        </label>
        <label className={label}>
          Down payment saved
          <input
            inputMode="numeric"
            value={down}
            onChange={(e) => setDown(e.target.value)}
            className={input}
          />
        </label>
        <label className={label}>
          Interest rate (%)
          <input
            type="number"
            inputMode="decimal"
            step="0.05"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className={input}
          />
        </label>
      </div>
      <div
        className="flex min-w-0 flex-col gap-4 rounded-[1.75rem] bg-navy p-6 text-white sm:p-8"
        aria-live="polite"
      >
        <p className="font-heading text-xs font-bold tracking-[0.2em] text-white/80 uppercase">
          You could shop up to about
        </p>
        <p className="font-heading text-5xl font-extrabold tracking-tight">
          {result.price > 0 ? formatPrice(result.price) : "—"}
        </p>
        {result.actual ? (
          <dl className="grid gap-2.5 border-t border-gold/50 pt-4 text-base">
            <div className="flex justify-between gap-4">
              <dt>Monthly payment at {rate}%</dt>
              <dd className="font-bold">{formatPrice(result.actual.monthly)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Stress-test rate used</dt>
              <dd className="font-bold">{result.qualifying.toFixed(2)}%</dd>
            </div>
          </dl>
        ) : (
          <p className="text-base text-white/85">
            Add your income and down payment to see your number.
          </p>
        )}
        <BookCallButton
          topic="buying"
          className="btn-lift mt-1 min-h-12 rounded-full bg-gold px-5 font-heading text-sm font-bold text-navy"
        >
          Talk through my numbers
        </BookCallButton>
        <p className="text-xs leading-5 text-white/75">
          A rough guide using lender limits (39% of income on housing, 44% on all debts) at the
          stress-test rate, with property tax of about 1% a year and $100 a month for heat. A lender
          gives you the real number.
        </p>
      </div>
    </div>
  );
}

/* ---------- Cash to close ---------- */

// Alberta has no land transfer tax: Land Titles charges $50 + $5 for every $5,000 (or part)
// to register the transfer, and the same again for the mortgage.
function landTitles(value: number) {
  return value > 0 ? 50 + 5 * Math.ceil(value / 5000) : 0;
}

function CashToClose() {
  const [price, setPrice] = useState(450000);
  const [down, setDown] = useState(10);
  const [lawyer, setLawyer] = useState("2000");
  const [inspection, setInspection] = useState("500");

  const r = useMemo(() => {
    const m = canadianMortgage(price, down, 4.5, 25);
    const transfer = landTitles(price);
    const mortgageFee = landTitles(m.loan);
    const total = m.down + transfer + mortgageFee + money(lawyer) + money(inspection);
    return { ...m, transfer, mortgageFee, total };
  }, [price, down, lawyer, inspection]);

  return (
    <div className="grid gap-8 rounded-[2rem] bg-white p-5 shadow-[0_24px_60px_rgb(20_40_75/0.10)] ring-1 ring-navy/5 sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-12">
      <div className="min-w-0">
        <label
          htmlFor="cash-price"
          className="flex items-baseline justify-between gap-4 font-heading font-bold text-navy"
        >
          <span className="text-sm">Home price</span>
          <span className="text-2xl font-extrabold tracking-tight">{formatPrice(price)}</span>
        </label>
        <input
          id="cash-price"
          type="range"
          min={150000}
          max={2000000}
          step={5000}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="mt-3 h-11 w-full cursor-pointer"
        />
        <fieldset className="mt-6 min-w-0">
          <legend className={label}>Down payment</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[5, 10, 15, 20].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={down === value}
                onClick={() => setDown(value)}
                className={`min-h-11 rounded-full border-[1.5px] border-navy px-4 font-heading text-sm font-bold ${
                  down === value ? "bg-navy text-white" : "text-navy hover:bg-mist"
                }`}
              >
                {value}%
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className={label}>
            Lawyer (your quote)
            <input
              inputMode="numeric"
              value={lawyer}
              onChange={(e) => setLawyer(e.target.value)}
              className={input}
            />
          </label>
          <label className={label}>
            Home inspection (your quote)
            <input
              inputMode="numeric"
              value={inspection}
              onChange={(e) => setInspection(e.target.value)}
              className={input}
            />
          </label>
        </div>
      </div>
      <div
        className="flex min-w-0 flex-col gap-4 rounded-[1.75rem] bg-navy p-6 text-white sm:p-8"
        aria-live="polite"
      >
        <p className="font-heading text-xs font-bold tracking-[0.2em] text-white/80 uppercase">
          Cash you&apos;ll need
        </p>
        <p className="font-heading text-5xl font-extrabold tracking-tight">
          {formatPrice(r.total)}
        </p>
        <dl className="grid gap-2.5 border-t border-gold/50 pt-4 text-base">
          <div className="flex justify-between gap-4">
            <dt>Down payment</dt>
            <dd className="font-bold">{formatPrice(r.down)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Land Titles: transfer</dt>
            <dd className="font-bold">{formatPrice(r.transfer)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Land Titles: mortgage</dt>
            <dd className="font-bold">{formatPrice(r.mortgageFee)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Lawyer and inspection</dt>
            <dd className="font-bold">{formatPrice(money(lawyer) + money(inspection))}</dd>
          </div>
        </dl>
        <p className="text-sm leading-6 text-white/85">
          Alberta has no land transfer tax. Mortgage insurance ({formatPrice(r.cmhc)}) is added to
          your mortgage, not paid in cash. Your lawyer will also adjust for property tax (and condo
          fees) the seller already paid.
        </p>
        <BookCallButton
          topic="buying"
          className="btn-lift mt-1 min-h-12 rounded-full bg-gold px-5 font-heading text-sm font-bold text-navy"
        >
          Talk through my numbers
        </BookCallButton>
      </div>
    </div>
  );
}
