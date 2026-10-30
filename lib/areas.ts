export type Community = {
  name: string;
  note?: string;
  /** Public path for a photo whose filename matches this community. */
  photo?: string;
};

export type Area = {
  slug: string;
  name: string;
  summary: string;
  details: string[];
  communities: Community[];
};

export const areas: Area[] = [
  {
    slug: "castle-downs",
    name: "Castle Downs",
    summary:
      "Northwest Edmonton communities Adnan works in, including Chambery, where he lives.",
    details: [
      "Castle Downs brings together Chambery, Elsinore, Baturyn, Canossa, Rapperswill, Beaumaris, Caernarvon, Carlisle, Dunluce, and Lorelei.",
      "Chambery is Adnan's home area. He calls it Your Northwest Edmonton Neighbour.",
      "Say which of these communities you want to buy, sell, or invest in. This page lists the names only. It does not quote prices or school ratings.",
    ],
    communities: [
      {
        name: "Chambery",
        note: "Adnan's home area. Your Northwest Edmonton Neighbour.",
      },
      { name: "Elsinore" },
      {
        name: "Baturyn",
        photo: "/areas/baturyn.png",
      },
      { name: "Canossa" },
      {
        name: "Rapperswill",
        photo: "/areas/rapperswill.png",
      },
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
    summary:
      "Far-north Edmonton communities Adnan groups together when the search is for new builds.",
    details: [
      "This group is Schonsee, McConachie, Cy Becker, Crystallina Nera, Hollick-Kenyon, Lago Lindo, Klarvatten, and Albany.",
      "Tell Adnan which community you want to see and whether you are buying or selling. The names are here so you can start that conversation. Prices and builder rankings are not.",
    ],
    communities: [
      { name: "Schonsee" },
      { name: "McConachie" },
      { name: "Cy Becker" },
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
    summary:
      "Glenora, Crestwood, Grovenor, and North Glenora, grouped as mature river valley neighbourhoods.",
    details: [
      "Adnan uses this group for four mature neighbourhoods: Glenora, Crestwood, Grovenor, and North Glenora.",
      "If one of these communities is where you want to be, name it when you get in touch. He can talk through a specific home with you. This page is not a market report.",
    ],
    communities: [
      { name: "Glenora" },
      { name: "Crestwood" },
      {
        name: "Grovenor",
        photo: "/areas/grovenor.png",
      },
      {
        name: "North Glenora",
        photo: "/areas/north-glenora.png",
      },
    ],
  },
];

export function getArea(slug: string) {
  return areas.find((area) => area.slug === slug) ?? null;
}

export function communityHasPhoto(
  community: Community,
): community is Community & { photo: string } {
  return Boolean(community.photo);
}
