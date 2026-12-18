// Edmonton regions and communities for the Communities pages.
// General descriptions only: no prices or school ratings, and nothing about where Adnan lives.

export type Community = {
  name: string;
  /** Text used to search the MLS® feed, if different from the name. */
  search?: string;
  /** A town or county: matched on the MLS® city, not the community. */
  town?: boolean;
};

export type CommunityGroup = { label?: string; communities: Community[] };

export type Area = {
  slug: string;
  name: string;
  tagline: string;
  /** North and central are where Adnan focuses; shown with a badge. */
  focus?: boolean;
  summary: string;
  photo: string | null;
  photoAlt: string;
  groups: CommunityGroup[];
};

const c = (...names: string[]): Community[] => names.map((name) => ({ name }));

export const areas: Area[] = [
  {
    slug: "north-edmonton",
    name: "North Edmonton",
    tagline: "Where I focus",
    focus: true,
    summary:
      "From the quiet loops and cul-de-sacs of Castle Downs to newer lake and pond communities in the far north, plus established neighbourhoods in between. North Edmonton is where I do much of my work, and I know these streets well.",
    photo: null,
    photoAlt: "",
    groups: [
      {
        label: "Castle Downs",
        communities: c(
          "Chambery",
          "Elsinore",
          "Baturyn",
          "Canossa",
          "Rapperswill",
          "Beaumaris",
          "Caernarvon",
          "Carlisle",
          "Dunluce",
          "Lorelei",
        ),
      },
      {
        label: "Newer north",
        communities: c(
          "Schonsee",
          "McConachie",
          "Cy Becker",
          "Brintnell",
          "Crystallina Nera",
          "Hollick-Kenyon",
          "Lago Lindo",
          "Klarvatten",
          "Albany",
        ),
      },
      {
        label: "Established north",
        communities: c(
          "Delwood",
          "Evansdale",
          "Dickinsfield",
          "Kildare",
          "McLeod",
          "Kilkenny",
          "Londonderry",
          "Lauderdale",
          "Killarney",
          "Oxford",
          "Carlton",
          "Belle Rive",
          "Eaux Claires",
        ),
      },
    ],
  },
  {
    slug: "central-edmonton",
    name: "Central Edmonton",
    tagline: "Where I focus",
    focus: true,
    summary:
      "Downtown and Oliver condos, character homes in Westmount and Glenora, and established streets close to the river valley and the university. A strong fit for investors, first-time buyers and anyone who wants to be close to it all.",
    photo: "/images/buy/edmonton-walterdale-bridge.jpg",
    photoAlt: "Walterdale Bridge and downtown Edmonton",
    groups: [
      {
        label: "Downtown & core",
        communities: [
          { name: "Downtown", search: "Downtown (Edmonton)" },
          // The City renamed Oliver; the MLS® feed uses the new name.
          { name: "Oliver", search: "Wîhkwêntôwin" },
          ...c("Queen Mary Park", "McCauley", "Alberta Avenue", "Westmount", "Inglewood"),
        ],
      },
      {
        label: "River valley",
        communities: c("Glenora", "Crestwood", "Grovenor", "North Glenora"),
      },
      {
        label: "South of the river",
        communities: c("Garneau", "Strathcona", "Ritchie"),
      },
    ],
  },
  {
    slug: "west-edmonton",
    name: "West Edmonton",
    tagline: "West of downtown",
    summary:
      "Established family neighbourhoods near the river valley and newer communities out toward Lewis Farms, with quick access to Whitemud Drive and the Anthony Henday.",
    photo: "/images/buy/edmonton-river-valley-autumn.jpg",
    photoAlt: "Edmonton's river valley in the fall",
    groups: [
      {
        communities: c(
          "Rosenthal",
          "Secord",
          "Webber Greens",
          "The Hamptons",
          "Glastonbury",
          "Granville",
          "Callingwood",
          "Lymburn",
          "Laurier Heights",
          "Meadowlark Park",
          "Jasper Park",
        ),
      },
    ],
  },
  {
    slug: "south-edmonton",
    name: "South Edmonton",
    tagline: "South & southeast",
    summary:
      "Newer communities like Windermere and Summerside, established Mill Woods, and mature southeast streets like Ottewell and Bonnie Doon.",
    photo: null,
    photoAlt: "",
    groups: [
      {
        communities: c(
          "Terwillegar Towne",
          "Windermere",
          "Summerside",
          "Ellerslie",
          "Rutherford",
          "Mill Woods",
          "Ottewell",
          "Bonnie Doon",
          "Strathearn",
          "Gold Bar",
          "Capilano",
        ),
      },
    ],
  },
  {
    slug: "surrounding-area",
    name: "Surrounding area",
    tagline: "Beyond city limits",
    summary:
      "The communities around Edmonton, from St. Albert and Sherwood Park to Spruce Grove, Leduc and rural Sturgeon County.",
    photo: null,
    photoAlt: "",
    groups: [
      {
        communities: [
          ...[
            "St. Albert",
            "Sherwood Park",
            "Spruce Grove",
            "Stony Plain",
            "Leduc",
            "Beaumont",
            "Fort Saskatchewan",
          ].map((name) => ({ name, town: true })),
          { name: "Sturgeon County", search: "Rural Sturgeon County", town: true },
        ],
      },
    ],
  },
];

export function getArea(slug: string) {
  return areas.find((area) => area.slug === slug) ?? null;
}

export function searchTerm(community: Community) {
  return community.search ?? community.name;
}

export function allCommunities(area: Area) {
  return area.groups.flatMap((g) => g.communities);
}
