export type Area = {
  slug: string;
  name: string;
  summary: string;
  details: string[];
};

export const areas: Area[] = [
  {
    slug: "sample-downtown",
    name: "Sample Downtown",
    summary: "Sample notes for a central neighborhood in Sample City.",
    details: [
      "This page is sample copy for layout review. Replace it with a real description before launch.",
      "Use this space for streets, housing, and what a buyer should know. These neighborhood names are placeholders, not a real market.",
    ],
  },
  {
    slug: "sample-heights",
    name: "Sample Heights",
    summary: "Sample notes for a residential neighborhood in Sample City.",
    details: [
      "This page is sample copy for layout review. Replace it with a real description before launch.",
      "Describe blocks, home styles, and everyday errands here once the real service area is confirmed.",
    ],
  },
  {
    slug: "sample-lakes",
    name: "Sample Lakes",
    summary: "Sample notes for a neighborhood near sample water in Sample City.",
    details: [
      "This page is sample copy for layout review. Replace it with a real description before launch.",
      "Add the real shoreline, parks, and housing notes when this area is ready to publish.",
    ],
  },
];

export function getArea(slug: string) {
  return areas.find((area) => area.slug === slug) ?? null;
}
