import Link from "next/link";
import type { MlsFilters as Filters } from "@/lib/mls/queries";
import { buttonCyan, fieldClass, labelClass } from "@/lib/site";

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
      className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-6"
    >
      <div className="sm:col-span-2 lg:col-span-6">
        <label htmlFor="mls-q" className={labelClass}>
          Address, neighbourhood or MLS® number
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
      <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-6">
        <button type="submit" className={buttonCyan}>
          Search
        </button>
        <Link href="/homes" className="min-h-12 px-2 py-3 text-sm text-navy underline">
          Clear
        </Link>
      </div>
      <input type="hidden" name="sort" value={values.sort ?? "newest"} />
    </form>
  );
}
