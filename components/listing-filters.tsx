import Link from "next/link";
import type { ListingFilters } from "@/lib/listings";
import { buttonCyan, buttonLine, fieldClass, labelClass } from "@/lib/site";

const statuses = [
  { value: "", label: "Any status" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "sold", label: "Sold" },
];

const bedOptions = [
  { value: "", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
];

export function ListingFilters({
  cities,
  values,
}: {
  cities: string[];
  values: ListingFilters;
}) {
  const cityOptions = [...cities];
  if (values.city && !cityOptions.includes(values.city)) {
    cityOptions.unshift(values.city);
  }

  return (
    <form
      method="get"
      action="/listings"
      aria-label="Filter listings"
      className="grid gap-5 border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div>
        <label htmlFor="filter-city" className={labelClass}>
          City
        </label>
        {cityOptions.length > 0 ? (
          <select
            id="filter-city"
            name="city"
            defaultValue={values.city ?? ""}
            className={fieldClass}
          >
            <option value="">All cities</option>
            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="filter-city"
            name="city"
            type="text"
            defaultValue={values.city ?? ""}
            placeholder="Edmonton"
            className={fieldClass}
          />
        )}
      </div>
      <div>
        <label htmlFor="filter-status" className={labelClass}>
          Status
        </label>
        <select
          id="filter-status"
          name="status"
          defaultValue={values.status ?? ""}
          className={fieldClass}
        >
          {statuses.map((status) => (
            <option key={status.value || "any"} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-beds" className={labelClass}>
          Beds
        </label>
        <select
          id="filter-beds"
          name="beds"
          defaultValue={values.beds ?? ""}
          className={fieldClass}
        >
          {bedOptions.map((option) => (
            <option key={option.value || "any"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-price" className={labelClass}>
          Max price
        </label>
        <input
          id="filter-price"
          name="maxPrice"
          type="number"
          inputMode="numeric"
          min={0}
          step={1000}
          defaultValue={values.maxPrice ?? ""}
          placeholder="No maximum"
          className={fieldClass}
        />
      </div>
      <div className="flex flex-col justify-end gap-3 sm:col-span-2 lg:col-span-1">
        <button type="submit" className={buttonCyan}>
          Apply
        </button>
        <Link href="/listings" className={`${buttonLine} text-center`}>
          Clear
        </Link>
      </div>
      <p className="text-sm text-muted sm:col-span-2 lg:col-span-5">
        Bed counts are minimums. A development site has no bedroom count, so it stays out of bedroom filters. Price is a maximum. Filters apply only to listings Adnan publishes.
      </p>
    </form>
  );
}
