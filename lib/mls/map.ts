// Turns one DDF® Property record into a row for the "MlsListing" table.
// Every field is read defensively: the feed leaves many fields empty.

export type DdfMedia = {
  MediaURL?: string | null;
  Order?: number | null;
  PreferredPhotoYN?: boolean | null;
  MediaCategory?: string | null;
};

export type DdfProperty = Record<string, unknown> & {
  ListingKey?: string;
  Media?: DdfMedia[] | null;
};

export type MlsRow = {
  listingKey: string;
  mlsNumber: string;
  status: string;
  price: number;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  community: string;
  propertyType: string;
  structureType: string;
  beds: number;
  baths: number;
  halfBaths: number;
  sqft: number;
  lotSize: string;
  yearBuilt: number;
  taxes: number;
  parking: string;
  latitude: number | null;
  longitude: number | null;
  remarks: string;
  photos: string;
  listingUrl: string;
  agentKeys: string;
  officeKey: string;
  listedAt: Date | null;
  modifiedAt: Date | null;
};

function text(value: unknown, max = 500) {
  if (typeof value === "string") return value.trim().slice(0, max);
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.filter((v) => typeof v === "string").join(", ").slice(0, max);
  return "";
}

function int(value: unknown) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

function num(value: unknown) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n !== 0 ? n : null;
}

function date(value: unknown) {
  if (typeof value !== "string" || !value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function stripUtm(url: string) {
  try {
    const u = new URL(url);
    for (const key of [...u.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return "";
  }
}

export function photoList(media: DdfMedia[] | null | undefined) {
  if (!Array.isArray(media)) return [];
  return media
    .filter((m) => typeof m?.MediaURL === "string" && m.MediaURL.startsWith("http"))
    .filter((m) => !m.MediaCategory || /photo|image/i.test(m.MediaCategory))
    .sort((a, b) => {
      if (a.PreferredPhotoYN && !b.PreferredPhotoYN) return -1;
      if (b.PreferredPhotoYN && !a.PreferredPhotoYN) return 1;
      return (a.Order ?? 0) - (b.Order ?? 0);
    })
    .map((m) => m.MediaURL as string)
    .slice(0, 40);
}

// Some feeds repeat the direction ("Crescent NW NW"); keep one.
function tidyAddress(value: string) {
  return value.replace(/\b(NW|NE|SW|SE|N|S|E|W)(\s+\1)+\b/gi, "$1").replace(/\s{2,}/g, " ").trim();
}

function community(p: DdfProperty) {
  for (const value of [text(p.SubdivisionName, 120), text(p.CityRegion, 120)]) {
    if (value && !/^(none|n\/a|na|-|unknown)$/i.test(value)) return value;
  }
  return "";
}

function streetAddress(p: DdfProperty) {
  const unparsed = text(p.UnparsedAddress, 200);
  if (unparsed) return tidyAddress(unparsed);
  const unit = text(p.UnitNumber, 20);
  const street = [text(p.StreetNumber, 20), text(p.StreetName, 80), text(p.StreetSuffix, 20), text(p.StreetDirSuffix, 10)]
    .filter(Boolean)
    .join(" ");
  return tidyAddress(unit && street ? `${unit} ${street}` : street);
}

export function mapProperty(p: DdfProperty): MlsRow | null {
  const listingKey = text(p.ListingKey, 60);
  if (!listingKey) return null;
  const lotArea = num(p.LotSizeArea);
  const lotUnits = text(p.LotSizeUnits, 30);
  return {
    listingKey,
    mlsNumber: text(p.ListingId, 40),
    status: text(p.StandardStatus, 40),
    price: int(p.ListPrice),
    address: streetAddress(p),
    city: text(p.City, 80),
    province: text(p.StateOrProvince, 40),
    postalCode: text(p.PostalCode, 12),
    community: community(p),
    propertyType: text(p.PropertySubType, 80),
    structureType: text(p.StructureType, 120),
    beds: int(p.BedroomsTotal),
    baths: int(p.BathroomsTotalInteger),
    halfBaths: int(p.BathroomsPartial),
    sqft: int(p.LivingArea) || int(p.BuildingAreaTotal),
    lotSize: lotArea ? `${Math.round(lotArea).toLocaleString("en-CA")} ${lotUnits || "sq ft"}`.trim() : text(p.LotSizeDimensions, 60),
    yearBuilt: int(p.YearBuilt),
    taxes: int(p.TaxAnnualAmount),
    parking: text(p.ParkingFeatures, 200),
    latitude: num(p.Latitude),
    longitude: num(p.Longitude),
    remarks: text(p.PublicRemarks, 6000),
    photos: JSON.stringify(photoList(p.Media)),
    listingUrl: stripUtm(text(p.ListingURL, 500)),
    // Listing agent and co-listing agent, stored as "|key1|key2|" so one LIKE finds either.
    agentKeys: agentKeys(p),
    officeKey: text(p.ListOfficeKey, 60),
    listedAt: date(p.OriginalEntryTimestamp),
    modifiedAt: date(p.ModificationTimestamp),
  };
}

function agentKeys(p: DdfProperty) {
  const keys = [p.ListAgentKey, p.CoListAgentKey]
    .map((value) => (typeof value === "string" || typeof value === "number" ? String(value).trim() : ""))
    .filter(Boolean);
  return keys.length ? `|${keys.join("|")}|` : "";
}
