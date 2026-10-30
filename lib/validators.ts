import { z } from "zod";

export const listingStatusSchema = z.enum(["active", "pending", "sold"]);

const gallerySchema = z.array(z.string().trim().min(1).max(500)).max(24);

function isHttpUrlOrEmpty(value: string) {
  if (value.length === 0) return true;
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.length > 0;
  } catch {
    return false;
  }
}

const realtorUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(isHttpUrlOrEmpty, "REALTOR.ca link must be an http or https URL");

export const listingWriteSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(120).optional(),
  address: z.string().trim().min(2).max(200),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(2).max(40),
  zip: z.string().trim().min(3).max(12),
  price: z.coerce.number().int().nonnegative(),
  beds: z.coerce.number().int().nonnegative(),
  baths: z.coerce.number().nonnegative().max(99),
  sqft: z.coerce.number().int().nonnegative(),
  status: listingStatusSchema,
  description: z.string().trim().min(1).max(8000),
  imageUrl: z.string().trim().min(1).max(500),
  realtorUrl: realtorUrlSchema.optional(),
  gallery: gallerySchema.optional(),
  published: z.boolean().optional(),
});

export const listingPatchSchema = listingWriteSchema.partial().refine((value) => {
  return Object.values(value).some((item) => item !== undefined);
}, "Provide at least one field to update");

export const testimonialWriteSchema = z.object({
  quote: z.string().trim().min(2).max(2000),
  name: z.string().trim().min(2).max(80),
  detail: z.string().trim().min(2).max(200),
  published: z.boolean().optional(),
});

export const testimonialPatchSchema = testimonialWriteSchema.partial().refine((value) => {
  return Object.values(value).some((item) => item !== undefined);
}, "Provide at least one field to update");

export const leadSchema = z.object({
  type: z.enum(["contact", "valuation", "listing", "buyer"]),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().max(30).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  listingSlug: z.string().trim().max(120).optional().default(""),
  company: z.string().optional(),
});

export function firstZodError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input";
}
