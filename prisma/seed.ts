import "dotenv/config";
import { createPrismaClient } from "../lib/db";

const prisma = createPrismaClient();

const house = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6";
const cottage = "https://images.unsplash.com/photo-1570129477492-45c003edd2be";
const modern = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c";
const luxury = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9";
const bungalow = "https://images.unsplash.com/photo-1568605114967-8130f3a36994";
const exterior = "https://images.unsplash.com/photo-1580587771525-78b9dba3b914";

const listings = [
  {
    slug: "sample-ranch-house",
    title: "Sample Ranch House",
    address: "101 Sample Lane",
    city: "Sample City",
    state: "CA",
    zip: "12345",
    price: 489000,
    beds: 4,
    baths: 2.5,
    sqft: 2100,
    status: "active",
    description:
      "Sample listing for the website preview. A single-level ranch house with a bright kitchen, a covered patio, and a wide backyard.",
    imageUrl: house,
    gallery: JSON.stringify([house, modern]),
  },
  {
    slug: "sample-cottage",
    title: "Sample Cottage",
    address: "220 Example Avenue",
    city: "Sample City",
    state: "CA",
    zip: "12345",
    price: 365000,
    beds: 3,
    baths: 2,
    sqft: 1450,
    status: "active",
    description:
      "Sample listing for the website preview. A cottage on a quiet street with a front porch, updated bath, and a small garden.",
    imageUrl: cottage,
    gallery: JSON.stringify([cottage, exterior]),
  },
  {
    slug: "sample-family-home",
    title: "Sample Family Home",
    address: "14 Demo Court",
    city: "Sample City",
    state: "CA",
    zip: "12345",
    price: 625000,
    beds: 5,
    baths: 3,
    sqft: 2800,
    status: "active",
    description:
      "Sample listing for the website preview. A two-story family home with a large living room, an upstairs laundry, and a three-car garage.",
    imageUrl: luxury,
    gallery: JSON.stringify([luxury, modern]),
  },
  {
    slug: "sample-sold-bungalow",
    title: "Sample Sold Bungalow",
    address: "8 Placeholder Drive",
    city: "Sample City",
    state: "CA",
    zip: "12345",
    price: 299000,
    beds: 2,
    baths: 1,
    sqft: 980,
    status: "sold",
    description:
      "Sample listing for the website preview. This bungalow is marked sold so the site can show a closed sale.",
    imageUrl: bungalow,
    gallery: JSON.stringify([bungalow, cottage]),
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

async function main() {
  for (const listing of listings) {
    await prisma.listing.upsert({
      where: { slug: listing.slug },
      update: listing,
      create: listing,
    });
  }

  await prisma.testimonial.deleteMany({
    where: { name: { in: testimonials.map((item) => item.name) } },
  });
  await prisma.testimonial.createMany({ data: testimonials });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
