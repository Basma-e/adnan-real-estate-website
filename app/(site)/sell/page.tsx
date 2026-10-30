import type { Metadata } from "next";
import { LeadForm } from "@/components/lead-form";
import { eyebrowClass, shell } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sell",
  description:
    "Request a home valuation from Adnan Shaben, REALTOR® with Sable Realty in North Edmonton.",
};

export default function SellPage() {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div>
          <p className={eyebrowClass}>Sell</p>
          <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
          <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
            Request a home valuation
          </h1>
          <div className="mt-6 max-w-xl space-y-4 text-base leading-7 text-ink">
            <p>
              Send the property address, your name, email, and phone. Adnan Shaben,
              B.Com., REALTOR® with Sable Realty since 2021, can follow up about a
              price conversation for a home in North Edmonton.
            </p>
            <p>
              This form does not show an instant price and it is not an appraisal.
              Helping you buy, sell, and invest with confidence.
            </p>
          </div>
        </div>
        <div className="border border-line p-5 sm:p-6">
          <LeadForm
            type="valuation"
            legend="Valuation request"
            submitLabel="Request valuation"
            showAddress
            showMessage={false}
          />
        </div>
      </div>
    </div>
  );
}
