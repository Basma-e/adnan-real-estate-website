// Photos for the Buy page, stored in /public/images/buy/.
// A step without its own photo shows the gold-silk card instead.

export type Photo = { src: string; alt: string; position?: string };

export const BUY_PHOTOS: {
  hero: Photo | null;
  band: Photo | null;
  steps: (Photo | null)[];
} = {
  hero: {
    src: "/images/buy/edmonton-skyline-sunset.jpg",
    alt: "Edmonton skyline at sunset",
    position: "62% 62%",
  },
  band: {
    src: "/images/buy/edmonton-river-valley-autumn.jpg",
    alt: "Edmonton river valley in the fall",
    position: "50% 45%",
  },
  steps: [
    {
      src: "/images/buy/edmonton-victoria-park-winter.jpg",
      alt: "Edmonton's river valley and downtown in winter",
      position: "50% 30%",
    },
    null, // 2 Pre-approved
    null, // 3 Down payment
    {
      src: "/images/buy/edmonton-walterdale-bridge.jpg",
      alt: "Walterdale Bridge and downtown Edmonton",
      position: "50% 55%",
    },
    null, // 5 Make an offer
    null, // 6 Remove conditions
    {
      src: "/images/buy/keys-handover.jpg",
      alt: "Handing over the keys to a new home",
      position: "50% 50%",
    },
  ],
};
