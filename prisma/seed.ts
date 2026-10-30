import "dotenv/config";
import { createPrismaClient } from "../lib/db";

const prisma = createPrismaClient();

const northGlenora = "/listings/north-glenora.png";
const rapperswill = "/listings/rapperswill.png";
const grovenor = "/listings/grovenor.png";
const sturgeon = "/listings/sturgeon-county.png";
const baranowPhoto = "/listings/baranow-313-14612-125-st.jpg";
const baranowCard = "/listings/baranow-sold.png";
const hudsonPhoto = "/listings/hudson-218-13907-136-st.jpg";
const hudsonCard = "/listings/hudson-sold.png";
const baturynPhoto = "/listings/baturyn-10530-173a-ave.jpg";
const baturynCard = "/listings/baturyn-sold.png";

const listings = [
  {
    slug: "north-glenora-bungalow",
    title: "North Glenora Bungalow",
    address: "North Glenora",
    city: "Edmonton",
    state: "AB",
    zip: "",
    price: 549900,
    beds: 4,
    baths: 3,
    sqft: 1165,
    status: "active",
    description:
      "4 bedroom, 3 bathroom bungalow in North Glenora, Edmonton, listed at $549,900. The home is 1,165 sq ft plus a finished basement, on a 902 m² pie lot on a tree-lined street, with a double detached garage. New shingles in 2024, sewer line in 2021, and furnace in 2026.",
    imageUrl: northGlenora,
    gallery: JSON.stringify([northGlenora]),
    published: true,
    createdAt: new Date("2026-10-30T20:00:00.000Z"),
  },
  {
    slug: "rapperswill-2-storey",
    title: "Rapperswill 2-Storey",
    address: "Rapperswill",
    city: "Edmonton",
    state: "AB",
    zip: "",
    price: 579900,
    beds: 5,
    baths: 3.5,
    sqft: 1972,
    status: "active",
    description:
      "5 bedroom, 3.5 bathroom 2-storey in Rapperswill, Edmonton, listed at $579,900. The home is 1,972 sq ft above grade. Built in 2013, with a double attached garage, a walk-through pantry, a mudroom, and a finished basement. Minutes from Anthony Henday and Albany shopping.",
    imageUrl: rapperswill,
    gallery: JSON.stringify([rapperswill]),
    published: true,
    createdAt: new Date("2026-10-30T19:00:00.000Z"),
  },
  {
    slug: "grovenor-development-site",
    title: "Grovenor Development Site",
    address: "Grovenor",
    city: "Edmonton",
    state: "AB",
    zip: "",
    price: 825000,
    beds: 0,
    baths: 0,
    sqft: 0,
    status: "active",
    description:
      "Development site in Grovenor, Edmonton, listed at $825,000. Lot size 842 m². Approved development permit for 10 units: four 2-storey homes, four basement suites, and two garage suites. The site is on Stony Plain Road, along the Valley Line West LRT.",
    imageUrl: grovenor,
    gallery: JSON.stringify([grovenor]),
    published: true,
    createdAt: new Date("2026-10-30T18:00:00.000Z"),
  },
  {
    slug: "sturgeon-county-bungalow",
    title: "Sturgeon County Bungalow",
    address: "Sturgeon County",
    city: "Sturgeon County",
    state: "AB",
    zip: "",
    price: 821392,
    beds: 5,
    baths: 3.5,
    sqft: 1974,
    status: "active",
    description: [
      "Judicial sale. This bungalow is offered as-is, and the sale is subject to court approval.",
      "5 bedroom, 3.5 bathroom bungalow on 4.94 acres in Sturgeon County, Alberta, listed at $821,392. The home is 1,974 sq ft with a finished basement, an oversized heated garage, a barn, and a shop of about 3,000 sq ft.",
    ].join("\n\n"),
    imageUrl: sturgeon,
    gallery: JSON.stringify([sturgeon]),
    published: true,
    createdAt: new Date("2026-10-30T17:00:00.000Z"),
  },
  {
    slug: "313-14612-125-st-nw-baranow",
    title: "Baranow Condo",
    address: "#313 14612 125 St NW",
    city: "Edmonton",
    state: "AB",
    zip: "",
    price: 230000,
    beds: 2,
    baths: 2,
    sqft: 0,
    status: "sold",
    description: [
      "2 bedroom, 2 bathroom condo at #313 14612 125 St NW in Baranow, Edmonton.",
      "Listed at $245,000. Sold for $230,000 in April 2026, $15,000 below the list price.",
    ].join("\n\n"),
    imageUrl: baranowPhoto,
    gallery: JSON.stringify([baranowPhoto, baranowCard]),
    published: true,
    createdAt: new Date("2026-10-30T16:00:00.000Z"),
  },
  {
    slug: "218-13907-136-st-nw-hudson",
    title: "Hudson Condo",
    address: "#218 13907 136 St NW",
    city: "Edmonton",
    state: "AB",
    zip: "",
    price: 135000,
    beds: 1,
    baths: 1,
    sqft: 0,
    status: "sold",
    description: [
      "1 bedroom condo at #218 13907 136 St NW in Hudson, Edmonton. Baths were not specified.",
      "Listed at $139,808. Sold for $135,000 in August 2026, $4,808 below the list price.",
    ].join("\n\n"),
    imageUrl: hudsonPhoto,
    gallery: JSON.stringify([hudsonPhoto, hudsonCard]),
    published: true,
    createdAt: new Date("2026-10-30T15:00:00.000Z"),
  },
  {
    slug: "10530-173a-ave-nw-baturyn",
    title: "Baturyn Bi-Level",
    address: "10530 173A Ave NW",
    city: "Edmonton",
    state: "AB",
    zip: "",
    price: 375000,
    beds: 5,
    baths: 1,
    sqft: 0,
    status: "sold",
    description: [
      "5 bedroom bi-level at 10530 173A Ave NW in Baturyn, Edmonton. Baths were not specified.",
      "Listed at $399,900. Sold for $375,000 in October 2026, $24,900 below the list price.",
    ].join("\n\n"),
    imageUrl: baturynPhoto,
    gallery: JSON.stringify([baturynPhoto, baturynCard]),
    published: true,
    createdAt: new Date("2026-10-30T14:00:00.000Z"),
  },
];

const testimonials = [
  {
    quote: "The tour, the offer, and the closing all felt organized and clear.",
    name: "Sample Buyer",
    detail: "Sample review. This is not a real client.",
  },
  {
    quote: "Our house was listed with honest pricing and steady updates.",
    name: "Sample Seller",
    detail: "Sample review. This is not a real client.",
  },
  {
    quote: "Questions were answered quickly, from the first call through the keys.",
    name: "Sample Client",
    detail: "Sample review. This is not a real client.",
  },
];

export async function replaceSampleListings() {
  const removed = await prisma.listing.deleteMany({
    where: {
      OR: [
        { slug: { startsWith: "sample-" } },
        { city: "Sample City" },
        { imageUrl: { contains: "images.unsplash.com" } },
      ],
    },
  });

  for (const listing of listings) {
    await prisma.listing.upsert({
      where: { slug: listing.slug },
      update: listing,
      create: listing,
    });
  }

  console.log(`Removed ${removed.count} sample listings. Saved ${listings.length} listings.`);
}

export async function disconnectSeed() {
  await prisma.$disconnect();
}

async function main() {
  await replaceSampleListings();

  await prisma.testimonial.deleteMany({
    where: { name: { in: testimonials.map((item) => item.name) } },
  });
  await prisma.testimonial.createMany({ data: testimonials });
}

function isDirectSeedRun() {
  const entry = (process.argv[1] ?? "").replace(/\\/g, "/");
  return entry.endsWith("/prisma/seed.ts") || entry.endsWith("/prisma/seed.js");
}

if (isDirectSeedRun()) {
  main()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error(error);
      await prisma.$disconnect();
      process.exit(1);
    });
}
