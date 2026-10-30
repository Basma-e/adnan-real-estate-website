"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";
import { fieldClass, labelClass } from "@/lib/site";

function monthlyPayment(principal: number, annualPercent: number, years: number) {
  if (!Number.isFinite(principal) || principal <= 0) return null;
  if (!Number.isFinite(years) || years <= 0) return null;
  const months = years * 12;
  const monthlyRate = annualPercent / 100 / 12;
  if (!Number.isFinite(monthlyRate) || monthlyRate < 0) return null;
  if (monthlyRate === 0) return principal / months;
  const factor = (1 + monthlyRate) ** months;
  return (principal * monthlyRate * factor) / (factor - 1);
}

export function MortgageCalculator() {
  const [price, setPrice] = useState("450000");
  const [downPayment, setDownPayment] = useState("90000");
  const [rate, setRate] = useState("6.5");
  const [years, setYears] = useState("30");

  const result = useMemo(() => {
    const homePrice = Number(price);
    const down = Number(downPayment);
    const principal =
      Number.isFinite(homePrice) && Number.isFinite(down)
        ? Math.max(0, homePrice - down)
        : 0;
    const payment = monthlyPayment(principal, Number(rate), Number(years));
    return { principal, payment };
  }, [price, downPayment, rate, years]);

  return (
    <form
      className="grid gap-5 border border-line bg-white p-5 sm:p-6"
      onSubmit={(event) => event.preventDefault()}
      aria-labelledby="payment-estimate"
    >
      <div>
        <h2 id="payment-estimate" className="text-2xl font-medium tracking-tight text-navy">
          Sample payment estimate
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Principal and interest only. Taxes and insurance are extra and are not included.
          These figures are a sample, not a loan offer.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="calc-price" className={labelClass}>
            Home price
          </label>
          <input
            id="calc-price"
            type="number"
            inputMode="decimal"
            min={0}
            step={1000}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="calc-down" className={labelClass}>
            Down payment
          </label>
          <input
            id="calc-down"
            type="number"
            inputMode="decimal"
            min={0}
            step={1000}
            value={downPayment}
            onChange={(event) => setDownPayment(event.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="calc-rate" className={labelClass}>
            Interest rate
          </label>
          <input
            id="calc-rate"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.1}
            value={rate}
            onChange={(event) => setRate(event.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="calc-years" className={labelClass}>
            Term in years
          </label>
          <select
            id="calc-years"
            value={years}
            onChange={(event) => setYears(event.target.value)}
            className={fieldClass}
          >
            <option value="15">15</option>
            <option value="20">20</option>
            <option value="30">30</option>
          </select>
        </div>
      </div>
      <div aria-live="polite" className="border-t border-line pt-5">
        <p className="text-xs font-medium tracking-[0.16em] text-navy uppercase">
          Principal and interest
        </p>
        <p className="mt-2 text-3xl font-medium tracking-tight text-navy">
          {result.payment === null ? "—" : `${formatPrice(result.payment)} / month`}
        </p>
        <p className="mt-2 text-sm text-muted">
          Loan amount used: {formatPrice(result.principal)}. Taxes and insurance are extra.
        </p>
      </div>
    </form>
  );
}
