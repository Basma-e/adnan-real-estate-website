import { revalidatePath } from "next/cache";

export function revalidateContent(slug?: string) {
  revalidatePath("/");
  revalidatePath("/listings");
  revalidatePath("/listings/[slug]", "page");
  if (slug) revalidatePath(`/listings/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/listings");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/testimonials");
}
