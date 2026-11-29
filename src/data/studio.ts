export type Frame = {
  src: string;
  title: string;
  place: string;
  kind: "Land" | "People" | "Wildlife" | "Shop";
  wide?: boolean;
};

export const frames: Frame[] = [
  {
    src: "/media/tromso.jpg",
    title: "Tromsø at last light",
    place: "Norway",
    kind: "Land",
    wide: true,
  },
  {
    src: "/media/reine.jpg",
    title: "Reine",
    place: "Lofoten, Norway",
    kind: "Land",
    wide: true,
  },
  {
    src: "/media/aurora.jpg",
    title: "Aurora",
    place: "Northern Norway",
    kind: "Land",
    wide: true,
  },
  {
    src: "/media/lisbon.jpg",
    title: "Alfama light",
    place: "Lisbon, Portugal",
    kind: "Land",
    wide: true,
  },
  {
    src: "/media/nyhavn.jpg",
    title: "Nyhavn",
    place: "Copenhagen",
    kind: "Land",
  },
  {
    src: "/media/castillo.jpg",
    title: "Castillo de la Mola",
    place: "Spain",
    kind: "Land",
  },
  {
    src: "/media/ig3.jpeg",
    title: "Island in the haze",
    place: "The Rockies",
    kind: "Land",
  },
  {
    src: "/media/cabin.jpg",
    title: "Red house on the water",
    place: "Reine, Norway",
    kind: "Land",
  },
  {
    src: "/media/sunrise.jpg",
    title: "Sunrise",
    place: "Norway",
    kind: "Land",
    wide: true,
  },
  {
    src: "/media/church.jpg",
    title: "Church on the ridge",
    place: "Norway",
    kind: "Land",
  },
  {
    src: "/media/homes.jpg",
    title: "Three homes",
    place: "Norway",
    kind: "Land",
  },
  {
    src: "/media/couple.jpg",
    title: "The bench",
    place: "Alicante",
    kind: "People",
  },
  {
    src: "/media/ig1.jpeg",
    title: "New light",
    place: "Portrait",
    kind: "People",
  },
  {
    src: "/media/ig2.jpeg",
    title: "After dark",
    place: "Street",
    kind: "People",
  },
  {
    src: "/media/reindeer.jpg",
    title: "Reindeer",
    place: "Norway",
    kind: "Wildlife",
  },
  {
    src: "/media/weld1.jpg",
    title: "Arc",
    place: "The shop",
    kind: "Shop",
  },
  {
    src: "/media/tormach.jpg",
    title: "Tormach",
    place: "CNC, the shop",
    kind: "Shop",
  },
];

export const disciplines = [
  {
    index: "01",
    name: "Landscape",
    line: "Design and build. Edmonton lots, from raw clay to a yard that drains.",
    detail: "Owner, Landscape Specialists. NAIT Landscape Architectural Technology, 2015. COR certified. Grading, patios, walls, irrigation, planting.",
  },
  {
    index: "02",
    name: "Photography",
    line: "Land, people, wildlife, product. No right frame — only an honest one.",
    detail: "Drone, night, street, portrait. Winters on the road: Norway, Portugal, Spain, Denmark, home.",
  },
  {
    index: "03",
    name: "Web & marketing",
    line: "Started on Squarespace. Rebuilt from scratch when the template ran out.",
    detail: "Then search, marketing, and a customer list. Landscape Specialists, Billet RC, Blabara, and this studio.",
  },
  {
    index: "04",
    name: "The shop",
    line: "Mill, weld, and the same patience in wood.",
    detail: "CNC risers, fabrication, product photography of the parts themselves. Making is the other half of designing.",
  },
  {
    index: "05",
    name: "Software",
    line: "Give me a day. I’ll make the dictation app free.",
    detail: "Built with his brother in 24 hours, then tested for a month. In Google Play review in under two months. If it never makes money, he’ll still use it.",
  },
] as const;
