export type Product = {
  slug: string;
  name: string;
  country: string;
  front: string;
  back: string;
  saying: string;       // local-language saying printed on the back
  meaning: string;      // English translation
  landmarks: string;
  price?: number;       // in Rupiah; leave empty to show "Pre-order"
  soon?: boolean;       // still in its garment bag: shown as "Coming soon"
};

// Edit prices here once they are final.
export const products: Product[] = [
  {
    slug: "tbilisi",
    name: "Tbilisi",
    country: "Georgia",
    front: "/tees/tbilisi-front.webp",
    back: "/tees/tbilisi-back.webp",
    saying: "სტუმარი ღვთისაა",
    meaning: "A guest is a gift from God.",
    landmarks: "Narikala Fortress · Bridge of Peace · Holy Trinity Cathedral",
  },
  {
    slug: "samarkand",
    name: "Samarkand",
    country: "Uzbekistan",
    front: "/tees/samarkand-front.webp",
    back: "/tees/samarkand-back.webp",
    saying: "Samarqand — sayqali roʻyi zamin",
    meaning: "Samarkand, the jewel of the face of the earth.",
    landmarks: "Registan · Tilya-Kori Madrasa · Sher-Dor Madrasa",
  },
  {
    slug: "cape-town",
    name: "Cape Town",
    country: "South Africa",
    front: "/tees/cape-town-front.webp",
    back: "/tees/cape-town-back.webp",
    saying: "Umuntu ngumuntu ngabantu",
    meaning: "A person is a person through other people.",
    landmarks: "Table Mountain · Lion's Head · Cape Town Stadium",
  },
  {
    slug: "riga",
    name: "Riga",
    country: "Latvia",
    front: "/tees/riga-front.webp",
    back: "/tees/riga-back.webp",
    saying: "Rīga nekad nebūs gatava",
    meaning: "Riga will never be finished.",
    landmarks: "St. Peter's Church · Riga Cathedral · House of the Blackheads",
  },
  // Coming soon: when a city's sketch is ready, fill in saying/meaning/landmarks,
  // point front/back at its own images and remove `soon: true`.
  {
    slug: "baku",
    name: "Baku",
    country: "Azerbaijan",
    front: "/tees/soon-a-front.webp",
    back: "/tees/soon-a-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "moscow",
    name: "Moscow",
    country: "Russia",
    front: "/tees/soon-b-front.webp",
    back: "/tees/soon-b-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "kazan",
    name: "Kazan",
    country: "Russia",
    front: "/tees/soon-a-front.webp",
    back: "/tees/soon-a-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "tallinn",
    name: "Tallinn",
    country: "Estonia",
    front: "/tees/soon-b-front.webp",
    back: "/tees/soon-b-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "yerevan",
    name: "Yerevan",
    country: "Armenia",
    front: "/tees/soon-a-front.webp",
    back: "/tees/soon-a-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "ararat",
    name: "Mount Ararat",
    country: "Armenian Highlands",
    front: "/tees/soon-b-front.webp",
    back: "/tees/soon-b-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "tashkent",
    name: "Tashkent",
    country: "Uzbekistan",
    front: "/tees/soon-a-front.webp",
    back: "/tees/soon-a-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "bishkek",
    name: "Bishkek",
    country: "Kyrgyzstan",
    front: "/tees/soon-b-front.webp",
    back: "/tees/soon-b-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "murmansk",
    name: "Murmansk",
    country: "Russia",
    front: "/tees/soon-a-front.webp",
    back: "/tees/soon-a-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
  {
    slug: "johannesburg",
    name: "Johannesburg",
    country: "South Africa",
    front: "/tees/soon-b-front.webp",
    back: "/tees/soon-b-back.webp",
    saying: "",
    meaning: "",
    landmarks: "",
    soon: true,
  },
];

export const SIZES = ["S", "M", "L", "XL", "XXL"];

// WhatsApp number in international format without "+", e.g. 6281234567890.
// Set NEXT_PUBLIC_WA_NUMBER in .env.local, or replace the fallback below.
export const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? "";

export const formatPrice = (p?: number) =>
  p ? "Rp " + p.toLocaleString("id-ID") : "Pre-order";
