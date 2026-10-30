import { ListingForm } from "@/app/admin/_components/listing-form";

export default function NewListingPage() {
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold text-[#0c2340]">New listing</h1>
      <ListingForm />
    </div>
  );
}
