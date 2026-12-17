// Photos for the Buy page. Put the files in /public/images/buy/ and set the path here,
// for example "/images/buy/hero.jpg". Leave null until a photo is chosen.

export const BUY_PHOTOS = {
  hero: null as string | null, // wide Edmonton scene behind the headline (river valley, skyline at golden hour)
  band: null as string | null, // full-width feature photo between sections (keys in hand, a front door)
  steps: [
    null, // 1 Book a call: a relaxed conversation, coffee, phone
    null, // 2 Pre-approved: paperwork, signing, a calm desk
    null, // 3 Down payment: savings, planning
    null, // 4 Search and tour: bright modern interior
    null, // 5 Make an offer: handshake, pen on paper
    null, // 6 Remove conditions: home inspection
    null, // 7 Keys: keys in hand, front door
  ] as (string | null)[],
};
