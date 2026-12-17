// CREA trademark and data notice, shown wherever DDF® listings appear.
export function MlsDisclaimer({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-2 text-[11px] leading-5 text-muted ${className}`}>
      <p>
        The listing data on this page is provided by REALTOR.ca through CREA&rsquo;s Data
        Distribution Facility (DDF&reg;). It is deemed reliable but is not guaranteed accurate by
        CREA. Listings are updated daily and include homes listed by many brokerages; each listing
        shows the brokerage that represents the seller.
      </p>
      <p>
        The trademarks REALTOR&reg;, REALTORS&reg;, and the REALTOR&reg; logo are controlled by The
        Canadian Real Estate Association (CREA) and identify real estate professionals who are
        members of CREA. The trademarks MLS&reg;, Multiple Listing Service&reg; and the associated
        logos are owned by CREA and identify the quality of services provided by real estate
        professionals who are members of CREA. The trademark DDF&reg; is owned by CREA and
        identifies CREA&rsquo;s Data Distribution Facility.
      </p>
    </div>
  );
}
