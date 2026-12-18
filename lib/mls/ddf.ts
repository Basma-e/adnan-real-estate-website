// CREA DDF® Web API client (OData v4, OAuth 2.0 client credentials).
// Docs: https://ddfapi-docs.realtor.ca/  The feed login lives only in Vercel env vars:
// DDF_USERNAME and DDF_PASSWORD. Never hard-code them.

const TOKEN_URL = process.env.DDF_TOKEN_URL?.trim() || "https://identity.crea.ca/connect/token";
export const DDF_BASE = process.env.DDF_BASE_URL?.trim() || "https://ddfapi.realtor.ca/odata/v1";

// Edmonton and the surrounding area. City names as they appear in the feed.
export const DEFAULT_CITIES = [
  "Edmonton",
  "St. Albert",
  "Sherwood Park",
  "Strathcona County",
  "Rural Strathcona County",
  "Spruce Grove",
  "Stony Plain",
  "Parkland County",
  "Rural Parkland County",
  "Leduc",
  "Leduc County",
  "Rural Leduc County",
  "Beaumont",
  "Fort Saskatchewan",
  "Sturgeon County",
  "Rural Sturgeon County",
  "Morinville",
  "Gibbons",
  "Bon Accord",
  "Legal",
  "Devon",
  "Calmar",
  "Nisku",
];

export function syncCities() {
  const fromEnv = process.env.MLS_CITIES?.split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_CITIES;
}

export function ddfConfigured() {
  return Boolean(process.env.DDF_USERNAME?.trim() && process.env.DDF_PASSWORD?.trim());
}

let cachedToken: { value: string; expiresAt: number } | null = null;

export async function getToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const username = process.env.DDF_USERNAME?.trim();
  const password = process.env.DDF_PASSWORD?.trim();
  if (!username || !password)
    throw new Error("DDF_USERNAME and DDF_PASSWORD are not set in Vercel");

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: username,
      client_secret: password,
      scope: "DDFApi_Read",
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`DDF login failed (${response.status}). Check DDF_USERNAME / DDF_PASSWORD.`);
  }
  const body = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error("DDF login returned no access token");
  cachedToken = {
    value: body.access_token,
    expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
}

export type ODataPage<T> = { value: T[]; "@odata.nextLink"?: string; "@odata.count"?: number };

export async function ddfGet<T>(url: string): Promise<ODataPage<T>> {
  const token = await getToken();
  const absolute = url.startsWith("http") ? url : new URL(url, `${DDF_BASE}/`).toString();
  const response = await fetch(absolute, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    signal: AbortSignal.timeout(25_000),
    cache: "no-store",
  });
  if (!response.ok) {
    const text = (await response.text()).slice(0, 300);
    throw new Error(`DDF request failed (${response.status}): ${text}`);
  }
  return (await response.json()) as ODataPage<T>;
}

function quote(value: string) {
  return `'${value.replace(/'/g, "''")}'`;
}

export function propertyUrl({ modifiedSince }: { modifiedSince?: Date } = {}) {
  // One "in" list keeps the query small (CREA rejects long "or" chains).
  const parts = [`City in (${syncCities().map(quote).join(",")})`];
  if (modifiedSince) parts.push(`ModificationTimestamp gt ${modifiedSince.toISOString()}`);
  const params = new URLSearchParams({
    $filter: parts.join(" and "),
    $top: "100",
    $orderby: "ModificationTimestamp asc",
  });
  // %20 rather than + for spaces: safest for OData servers.
  return `${DDF_BASE}/Property?${params.toString().replace(/\+/g, "%20")}`;
}

/** Every listing from one brokerage (used to fill in listing agents for Sable Realty right away). */
export function officeListingsUrl(officeKey: string) {
  const params = new URLSearchParams({
    $filter: `ListOfficeKey eq ${quote(officeKey)}`,
    $top: "100",
  });
  return `${DDF_BASE}/Property?${params.toString().replace(/\+/g, "%20")}`;
}

export function officeUrls(officeKey: string) {
  const params = new URLSearchParams({ $filter: `OfficeKey eq ${quote(officeKey)}` });
  return [
    `${DDF_BASE}/Office(${encodeURIComponent(quote(officeKey))})`,
    `${DDF_BASE}/Office?${params.toString().replace(/\+/g, "%20")}`,
  ];
}

// Reads a brokerage name from either a single Office record or an OData list.
export async function fetchOfficeName(officeKey: string) {
  let lastError = "";
  for (const url of officeUrls(officeKey)) {
    try {
      const body = (await ddfGet<Record<string, unknown>>(url)) as unknown as Record<
        string,
        unknown
      >;
      const record = (Array.isArray(body.value) ? body.value[0] : body) as
        Record<string, unknown> | undefined;
      const name = record?.OfficeName ?? record?.OfficeNameFull ?? record?.Name;
      if (typeof name === "string" && name.trim()) return { name: name.trim(), error: "" };
      lastError = `no OfficeName field (fields: ${Object.keys(record ?? {})
        .slice(0, 12)
        .join(", ")})`;
    } catch (error) {
      lastError = error instanceof Error ? error.message.slice(0, 200) : String(error);
    }
  }
  return { name: "", error: lastError };
}

// Reads a REALTOR®'s name from a Member record (used to find Adnan's own listings).
export async function fetchMemberName(memberKey: string) {
  const params = new URLSearchParams({ $filter: `MemberKey eq ${quote(memberKey)}` });
  const urls = [
    `${DDF_BASE}/Member(${encodeURIComponent(quote(memberKey))})`,
    `${DDF_BASE}/Member?${params.toString().replace(/\+/g, "%20")}`,
  ];
  let lastError = "";
  for (const url of urls) {
    try {
      const body = (await ddfGet<Record<string, unknown>>(url)) as unknown as Record<
        string,
        unknown
      >;
      const record = (Array.isArray(body.value) ? body.value[0] : body) as
        Record<string, unknown> | undefined;
      const full = record?.MemberFullName;
      const parts = [record?.MemberFirstName, record?.MemberLastName].filter(
        (v): v is string => typeof v === "string" && v.trim() !== "",
      );
      const name = typeof full === "string" && full.trim() ? full.trim() : parts.join(" ").trim();
      if (name) return { name, error: "" };
      lastError = `no member name (fields: ${Object.keys(record ?? {})
        .slice(0, 12)
        .join(", ")})`;
    } catch (error) {
      lastError = error instanceof Error ? error.message.slice(0, 200) : String(error);
    }
  }
  return { name: "", error: lastError };
}
