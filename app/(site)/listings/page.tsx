import { permanentRedirect } from "next/navigation";

// "My listings" now lives inside the Listings page, with the full MLS® search.
export default function ListingsPage() {
  permanentRedirect("/homes");
}
