import Link from "next/link";
import type { MlsFilters as Filters } from "@/lib/mls/queries";
import { fieldClass, labelClass } from "@/lib/site";

const PRICES = [
  200000, 250000, 300000, 350000, 400000, 450000, 500000, 600000, 700000, 800000, 1000000, 1500000,
];

function priceLabel(value: number) {
  return value >= 1_000_000 ? `$${value / 1_000_000}M` : `$${value / 1000}K`;
}

type Facet = { value: string; n: number };

export function MlsFilters({
  values,
  cities,
  types,
}: {
  values: Filters;
  cities: Facet[];
  types: Facet[];
}) {
  return (
    <form
      method="get"
      action="/homes"
      aria-label="Search homes"
      className="grid grid-cols-2 gap-x-3 gap-y-4 rounded-[2rem] bg-white p-5 shadow-[0_24px_60px_rgb(20_40_75/0.14)] ring-1 ring-navy/5 sm:gap-x-4 sm:p-7 lg:grid-cols-6"
    >
      <div className="col-span-2 lg:col-span-6">
        <label htmlFor="mls-q" className={labelClass}>
          Neighbourhood, address or MLS®
        </label>
        <input
          id="mls-q"
          name="q"
          type="search"
          defaultValue={values.q ?? ""}
          placeholder="e.g. Chambery, 173 Ave, E4512345"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="mls-city" className={labelClass}>
          Area
        </label>
        <select id="mls-city" name="city" defaultValue={values.city ?? ""} className={fieldClass}>
          <option value="">All areas</option>
          {cities.map((c) => (
            <option key={c.value} value={c.value}>
              {c.value} ({c.n})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="mls-type" className={labelClass}>
          Type
        </label>
        <select id="mls-type" name="type" defaultValue={values.type ?? ""} className={fieldClass}>
          <option value="">Any type</option>
          {types.map((t) => (
            <option key={t.value} value={t.value}>
              {t.value}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="mls-min" className={labelClass}>
          Min price
        </label>
        <select
          id="mls-min"
          name="minPrice"
          defaultValue={values.minPrice ? String(values.minPrice) : ""}
          className={fieldClass}
        >
          <option value="">No min</option>
          {PRICES.map((p) => (
            <option key={p} value={p}>
              {priceLabel(p)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="mls-max" className={labelClass}>
          Max price
        </label>
        <select
          id="mls-max"
          name="maxPrice"
          defaultValue={values.maxPrice ? String(values.maxPrice) : ""}
          className={fieldClass}
        >
          <option value="">No max</option>
          {PRICES.map((p) => (
            <option key={p} value={p}>
              {priceLabel(p)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="mls-beds" className={labelClass}>
          Beds
        </label>
        <select
          id="mls-beds"
          name="beds"
          defaultValue={values.beds ? String(values.beds) : ""}
          className={fieldClass}
        >
          <option value="">Any</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}+
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="mls-baths" className={labelClass}>
          Baths
        </label>
        <select
          id="mls-baths"
          name="baths"
          defaultValue={values.baths ? String(values.baths) : ""}
          className={fieldClass}
        >
          <option value="">Any</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}+
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-2 flex flex-wrap items-center gap-3 lg:col-span-6">
        <button
          type="submit"
          className="btn-lift inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-8 font-heading text-sm font-semibold tracking-[0.16em] text-white uppercase"
        >
          Search homes
        </button>
        <Link
          href="/homes"
          className="inline-flex min-h-12 items-center px-2 text-sm text-navy underline decoration-gold underline-offset-4"
        >
          Clear filters
        </Link>
      </div>
      <input type="hidden" name="sort" value={values.sort ?? "newest"} />
    </form>
  );
}
