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

export const showingSchema = z.object({
  listing: z.string().trim().max(200).optional().default(""),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a day for the showing"),
  time: z.enum(["morning", "afternoon", "evening"]),
  altDate: z.string().trim().max(10).optional().default(""),
  altTime: z.string().trim().max(12).optional().default(""),
  preapproval: z.string().trim().max(12).optional().default(""),
  hasAgent: z.boolean().optional().default(false),
});

export const callSchema = z.object({
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a day for the call"),
  time: z.enum(["morning", "afternoon", "evening"]),
  topic: z.enum(["buying", "selling", "moving-up", "other"]).optional().default("other"),
});

export const leadSchema = z.object({
  type: z.enum(["contact", "valuation", "listing", "buyer", "showing", "call"]),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().max(30).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  listingSlug: z.string().trim().max(120).optional().default(""),
  company: z.string().optional(),
  showing: showingSchema.optional(),
  call: callSchema.optional(),
});

export type Lead = z.infer<typeof leadSchema>;

export function firstZodError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input";
}
