import { randomBytes } from "crypto";
import { db } from "@/lib/db";

export function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "listing";
}

export async function uniqueSlug(source: string, ignoreId?: string) {
  const base = slugify(source);
  let candidate = base;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const existing = await db.listing.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${base}-${randomBytes(2).toString("hex")}`;
  }

  return `${base}-${randomBytes(3).toString("hex")}`;
}
