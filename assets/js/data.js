// Rain — Static fallback data, used when Supabase is not configured.
// TODO confirm with Rain: the 12 launch artworks below are PLACEHOLDER titles/stories/images.
// Swap image_url for real archive scans and replace story copy before launch.

export const DROP_NAME = "The Rain Archive: Volume One"; // TODO confirm drop name with Rain

export const WOOD_PRICING = [
  { size: "A4", price: 1450 },
  { size: "A3", price: 2200 },
  { size: "A2", price: 3600 },
  { size: "A1", price: 5800 },
  { size: "A0", price: 9500 },
];

export const METAL_PRICING = [
  { size: "A4", price: 1650 },
  { size: "A3", price: 2450 },
  { size: "A2", price: 4200 },
  { size: "A1", price: 6800 },
  { size: "A0", price: 12500 },
];

function editionsFor(substrates, tier) {
  const out = [];
  const sizes = tier === "open"
    ? ["A4", "A3", "A2"]
    : tier === "limited"
    ? ["A3", "A2", "A1"]
    : ["A1", "A0"];
  substrates.forEach((sub) => {
    const table = sub === "wood" ? WOOD_PRICING : METAL_PRICING;
    sizes.forEach((sz) => {
      const row = table.find((r) => r.size === sz);
      if (row) out.push({ substrate: sub, size: sz, price: row.price });
    });
  });
  return out;
}

// tier: open | limited | collector
export const FALLBACK_ARTWORKS = [
  {
    id: "rain-01",
    title: "Washing Line, Woodstock",
    year: 2014,
    tier: "open",
    medium_tags: ["street", "documentary"],
    theme_tags: ["the mundane", "domestic"],
    story: "Someone's Tuesday, pinned up between two buildings. I shot it because nobody else would have stopped.",
    image_url: "assets/img/placeholder-art-1.jpg",
    substrates: ["wood"],
    edition_size: null,
    remaining: null,
  },
  {
    id: "rain-02",
    title: "Petrol Station, 2am",
    year: 2016,
    tier: "open",
    medium_tags: ["night", "urban"],
    theme_tags: ["the mundane", "solitude"],
    story: "Fluorescent light does something to a face that flattering light never could. I wanted that honesty.",
    image_url: "assets/img/placeholder-art-2.jpg",
    substrates: ["metal"],
    edition_size: null,
    remaining: null,
  },
  {
    id: "rain-03",
    title: "Plastic Chairs, Sea Point",
    year: 2012,
    tier: "open",
    medium_tags: ["still life", "coastal"],
    theme_tags: ["the mundane", "perspective"],
    story: "Four chairs facing the wrong way. Most people would call that a mistake. I call it the whole point.",
    image_url: "assets/img/placeholder-art-3.jpg",
    substrates: ["wood", "metal"],
    edition_size: null,
    remaining: null,
  },
  {
    id: "rain-04",
    title: "Corner Shop, First Light",
    year: 2018,
    tier: "open",
    medium_tags: ["street", "documentary"],
    theme_tags: ["the mundane", "ritual"],
    story: "Before the city decides what kind of day it's going to have.",
    image_url: "assets/img/placeholder-art-1.jpg",
    substrates: ["wood"],
    edition_size: null,
    remaining: null,
  },
  {
    id: "rain-05",
    title: "Power Lines Over Maitland",
    year: 2015,
    tier: "open",
    medium_tags: ["urban", "graphic"],
    theme_tags: ["the mundane", "geometry"],
    story: "Ugly, until you stand under it long enough.",
    image_url: "assets/img/placeholder-art-2.jpg",
    substrates: ["metal"],
    edition_size: null,
    remaining: null,
  },
  {
    id: "rain-06",
    title: "Bathwater, Still Warm",
    year: 2019,
    tier: "open",
    medium_tags: ["interior", "still life"],
    theme_tags: ["the mundane", "domestic", "tenderness"],
    story: "The most private rooms make the most honest pictures.",
    image_url: "assets/img/placeholder-art-3.jpg",
    substrates: ["wood"],
    edition_size: null,
    remaining: null,
  },
  {
    id: "rain-07",
    title: "Taxi Rank, Golden Hour",
    year: 2013,
    tier: "limited",
    medium_tags: ["street", "documentary"],
    theme_tags: ["perspective", "movement"],
    story: "Everyone's commute, lit like it mattered. It did.",
    image_url: "assets/img/placeholder-art-1.jpg",
    substrates: ["wood", "metal"],
    edition_size: 25, // TODO confirm with Rain: 25 vs 50 for Limited tier
    remaining: 19,
  },
  {
    id: "rain-08",
    title: "Dog Asleep on Concrete",
    year: 2017,
    tier: "limited",
    medium_tags: ["portrait", "documentary"],
    theme_tags: ["tenderness", "the mundane"],
    story: "Total surrender. I've never managed it myself, in front of a camera or otherwise.",
    image_url: "assets/img/placeholder-art-2.jpg",
    substrates: ["wood"],
    edition_size: 25,
    remaining: 22,
  },
  {
    id: "rain-09",
    title: "Highway Overpass, Two Figures",
    year: 2020,
    tier: "limited",
    medium_tags: ["urban", "graphic"],
    theme_tags: ["scale", "solitude"],
    story: "Bold enough to print large. Quiet enough to live with for thirty years.",
    image_url: "assets/img/placeholder-art-3.jpg",
    substrates: ["metal"],
    edition_size: 25,
    remaining: 25,
  },
  {
    id: "rain-10",
    title: "Laundromat, Closing Time",
    year: 2011,
    tier: "limited",
    medium_tags: ["interior", "documentary"],
    theme_tags: ["the mundane", "ritual"],
    story: "From the first roll of film I ever took seriously. Still the one I'd defend hardest.",
    image_url: "assets/img/placeholder-art-1.jpg",
    substrates: ["wood", "metal"],
    edition_size: 25,
    remaining: 14,
  },
  {
    id: "rain-11",
    title: "Atlantic, Unedited",
    year: 2021,
    tier: "collector",
    medium_tags: ["landscape", "fine art"],
    theme_tags: ["scale", "audacity"],
    story: "The piece I almost didn't release. Print it big or don't print it at all.",
    image_url: "assets/img/placeholder-art-2.jpg",
    substrates: ["metal"],
    edition_size: 10,
    remaining: 10,
  },
  {
    id: "rain-12",
    title: "Self-Portrait, Refused",
    year: 2022,
    tier: "collector",
    medium_tags: ["portrait", "fine art"],
    theme_tags: ["audacity", "tenderness"],
    story: "Eleven years of pointing the camera at everyone else. This is the one I finally let through.",
    image_url: "assets/img/placeholder-art-3.jpg",
    substrates: ["wood", "metal"],
    edition_size: 10,
    remaining: 7,
  },
].map((a) => ({
  ...a,
  editions: a.tier === "collector" ? [] : editionsFor(a.substrates, a.tier),
}));

export const TIER_LABELS = {
  open: "The Archive Print",
  limited: "The Collector Print",
  collector: "The Private Release",
};

export const TIER_DESCRIPTIONS = {
  open: "Open edition. Accessible, unsigned, printed to order on wood.",
  limited: "Limited edition of 25, signed and numbered, with a certificate of authenticity.",
  collector: "Rare, large-format, bespoke. Signed, premium packaging, enquiry-only.",
};

export const TESTIMONIAL_NOTE = "TODO: add collector testimonials once the first drop has shipped.";
