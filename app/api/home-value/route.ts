import { z } from "zod";
import { estimateHomeValue, HOME_TYPES, type HomeType } from "@/lib/home-value";

// Instant home value range for the "What's my home worth?" pop-up.
export const dynamic = "force-dynamic";

const schema = z.object({
  neighbourhood: z.string().trim().min(2, "Add your neighbourhood").max(80),
  type: z.enum(Object.keys(HOME_TYPES) as [HomeType, ...HomeType[]]),
  beds: z.coerce.number().int().min(0).max(8),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Check your details" },
      { status: 400 },
    );
  }
  try {
    const estimate = await estimateHomeValue(parsed.data);
    return Response.json({ estimate });
  } catch (error) {
    console.error("Home value estimate failed:", error);
    return Response.json({ estimate: null });
  }
}

// Neighbourhood names for the pop-up's suggestions.
export async function GET() {
  try {
    const { mlsPool } = await import("@/lib/mls/pool");
    const result = await mlsPool.query<{ value: string }>(
      `SELECT "community" AS value FROM "MlsListing" WHERE "community" <> '' GROUP BY 1 HAVING count(*) >= 2 ORDER BY 1 LIMIT 600`,
    );
    return Response.json(
      { neighbourhoods: result.rows.map((row) => row.value) },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch {
    return Response.json({ neighbourhoods: [] });
  }
}
