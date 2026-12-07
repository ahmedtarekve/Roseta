// ============================================================
// Products — edit names, prices and colors here
// price: the price of the "Medium" size (⚠️ all placeholder 300 as agreed)
// delta: the difference from the base price for each size
// image: the file name inside the images folder
// ============================================================
const PRODUCTS = [
  {
    id: "rose-garden",
    name: "Rose Garden Candle",
    short: "A pink rose bouquet in a glass cup",
    desc: "A natural wax candle shaped like a blooming rose bouquet inside an elegant glass cup. A soft rose scent that fills the room, and a piece of decor even before it is lit.",
    price: 300,
    colors: ["Pink", "White", "Peach"],
    sizes: [
      { label: "Small", delta: -50 },
      { label: "Medium", delta: 0 },
      { label: "Large", delta: 100 },
    ],
    image: "images/rose-field.jpg",
    inStock: true,
  },
  {
    id: "name-jar",
    name: "Custom Name Candle",
    short: "Your name, or someone you love, in gold letters",
    desc: "A pink candle in a glass jar with the name you choose written in shiny gold letters. A perfect, very personal gift. Write the requested name in the order notes field.",
    price: 300,
    colors: ["Pink", "White"],
    sizes: [
      { label: "Small", delta: -50 },
      { label: "Medium", delta: 0 },
      { label: "Large", delta: 100 },
    ],
    image: "images/name-jar.jpg",
    inStock: true,
  },
  {
    id: "heart-bubbles",
    name: "Pink Hearts Candle",
    short: "Bubble hearts with silver glitter and a satin bow",
    desc: "A candle shaped like pink bubble hearts studded with silver glitter and finished with a satin bow. A romantic look that works as a gift or decor for any corner of the home.",
    price: 300,
    colors: ["Pink", "White", "Red"],
    sizes: [
      { label: "Small", delta: -50 },
      { label: "Medium", delta: 0 },
      { label: "Large", delta: 100 },
    ],
    image: "images/heart.jpg",
    inStock: true,
  },
  {
    id: "glitter-roses",
    name: "White Glitter Roses Candle",
    short: "White roses over sparkling pink glitter",
    desc: "A glass cup filled with sparkling pink glitter and topped with white wax roses. When lit, the glitter reflects the light beautifully.",
    price: 300,
    colors: ["Pink", "White"],
    sizes: [
      { label: "Small", delta: -50 },
      { label: "Medium", delta: 0 },
      { label: "Large", delta: 100 },
    ],
    image: "images/glitter-jar.jpg",
    inStock: true,
  },
  {
    id: "classic-jar",
    name: "The Classic Candle",
    short: "Calm white with a twine bow and the Roseta label",
    desc: "Our classic candle: natural white wax in a glass jar with a twine bow and Roseta's signature label. Simple, elegant, and fits anywhere.",
    price: 300,
    colors: ["White", "Beige", "Light Pink"],
    sizes: [
      { label: "Small", delta: -50 },
      { label: "Medium", delta: 0 },
      { label: "Large", delta: 100 },
    ],
    image: "images/classic-jar.jpg",
    inStock: true,
  },
  {
    id: "green-roses",
    name: "Green Roses Candle",
    short: "Green roses with a special shimmer in a glass jar",
    desc: "A glass jar holding green natural-wax roses dusted with a soft shimmer and wrapped with a twine bow. A different, distinctive color for green lovers.",
    price: 300,
    colors: ["Green", "White"],
    sizes: [
      { label: "Small", delta: -50 },
      { label: "Medium", delta: 0 },
      { label: "Large", delta: 100 },
    ],
    image: "images/green-roses.jpg",
    inStock: true,
  },
];
