// Quick MLS® search on the landing page. Sends visitors to the full search under Listings.

const PRICES = [300000, 400000, 500000, 600000, 750000, 1000000, 1500000];

function priceLabel(value: number) {
  return value >= 1_000_000 ? `$${value / 1_000_000}M` : `$${value / 1000}K`;
}

const field =
  "min-h-12 w-full rounded-full border border-line bg-white px-5 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold";

export function HomeSearch() {
  return (
    <form
      method="get"
      action="/homes"
      role="search"
      aria-label="Search homes for sale"
      className="grid gap-2 rounded-[1.75rem] border border-white/15 bg-white/10 p-2 backdrop-blur-xl sm:grid-cols-[minmax(0,1fr)_8.5rem_9.5rem_auto] sm:rounded-full"
    >
      <label className="sr-only" htmlFor="home-q">
        City, neighbourhood, address or MLS® number
      </label>
      <input
        id="home-q"
        name="q"
        type="search"
        placeholder="Neighbourhood, address or MLS® #"
        className={field}
      />
      <div className="grid grid-cols-2 gap-2 sm:contents">
        <label className="sr-only" htmlFor="home-beds">
          Bedrooms
        </label>
        <select id="home-beds" name="beds" defaultValue="" className={`${field} cursor-pointer`}>
          <option value="">Any beds</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}+ beds
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="home-price">
          Maximum price
        </label>
        <select
          id="home-price"
          name="maxPrice"
          defaultValue=""
          className={`${field} cursor-pointer`}
        >
          <option value="">Any price</option>
          {PRICES.map((p) => (
            <option key={p} value={p}>
              Up to {priceLabel(p)}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="btn-lift min-h-12 rounded-full border border-gold bg-navy px-7 font-heading text-sm font-semibold tracking-[0.16em] text-white uppercase hover:bg-navy/80"
      >
        Search homes
      </button>
    </form>
  );
}
