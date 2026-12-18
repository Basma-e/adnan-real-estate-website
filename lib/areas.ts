// Edmonton community groups for the Communities pages.
// Facts here are general and sourced in Adnan's brain file (espo.ca, Wikipedia, City of Edmonton).
// No prices or school ratings, and nothing about where Adnan lives.

export type Community = {
  name: string;
  /** Text used to search the MLS® feed, if different from the name. */
  search?: string;
  note?: string;
};

export type Area = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  photo: string | null;
  photoAlt: string;
  communities: Community[];
};

export const areas: Area[] = [
  {
    slug: "castle-downs",
    name: "Castle Downs",
    tagline: "Northwest Edmonton",
    summary:
      "Quiet loops and cul-de-sacs, mostly single-detached homes, with parks and ponds close to home.",
    photo: "/areas/baturyn.png",
    photoAlt: "A home in Baturyn, Castle Downs",
    communities: [
      { name: "Chambery" },
      { name: "Elsinore" },
      { name: "Baturyn" },
      { name: "Canossa" },
      { name: "Rapperswill" },
      { name: "Beaumaris" },
      { name: "Caernarvon" },
      { name: "Carlisle" },
      { name: "Dunluce" },
      { name: "Lorelei" },
    ],
  },
  {
    slug: "far-north-new-builds",
    name: "Far-north new builds",
    tagline: "North Edmonton",
    summary:
      "Newer communities with lakes, pond parks and trails, and a mix of detached homes, duplexes and townhomes. A strong fit if you want something newer without leaving the city.",
    photo: null,
    photoAlt: "",
    communities: [
      { name: "Schonsee", note: "Lake community" },
      { name: "McConachie", note: "Still growing, with new builds" },
      { name: "Cy Becker", note: "Pond, trails and All Seasons Park" },
      { name: "Crystallina Nera" },
      { name: "Hollick-Kenyon" },
      { name: "Lago Lindo" },
      { name: "Klarvatten" },
      { name: "Albany" },
    ],
  },
  {
    slug: "mature-river-valley",
    name: "Mature river valley",
    tagline: "Central & west Edmonton",
    summary:
      "Established, tree-lined streets close to the river valley. Older character homes, mature trees and trails at your doorstep.",
    photo: "/images/buy/edmonton-river-valley-autumn.jpg",
    photoAlt: "Edmonton's river valley in the fall",
    communities: [
      { name: "Glenora", note: "River-valley views and heritage homes" },
      { name: "Crestwood", note: "Between two ravines, home to Candy Cane Lane" },
      { name: "Grovenor" },
      { name: "North Glenora" },
    ],
  },
  {
    slug: "edmonton-and-area",
    name: "More of Edmonton & area",
    tagline: "Across the city and beyond",
    summary:
      "I work across the whole city and the surrounding area, from mature east-end streets to the southwest and rural Sturgeon County.",
    photo: "/images/buy/edmonton-walterdale-bridge.jpg",
    photoAlt: "Walterdale Bridge and downtown Edmonton",
    communities: [
      { name: "Delwood" },
      { name: "Evansdale" },
      { name: "Dickinsfield" },
      { name: "Kildare" },
      { name: "McLeod" },
      { name: "Kilkenny" },
      { name: "Londonderry" },
      { name: "Lauderdale" },
      { name: "Killarney" },
      { name: "Ottewell" },
      { name: "Bonnie Doon" },
      { name: "Strathearn" },
      { name: "Gold Bar" },
      { name: "Terwillegar" },
      { name: "Sturgeon County", search: "Sturgeon" },
    ],
  },
];

export function getArea(slug: string) {
  return areas.find((area) => area.slug === slug) ?? null;
}

export function searchTerm(community: Community) {
  return community.search ?? community.name;
}
