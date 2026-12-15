import menu from "@/data/menu.json";
import herbIndex from "@/data/herbs.json";

export type Dish = { id: string; name: string; desc: string; price: number; img: string };
export type Category = { slug: string; short: string; title: string; dishes: Dish[] };

export const categories = menu as Category[];
export const herbs = herbIndex as { name: string; dishes: string[] }[];
export const dishCount = categories.reduce((n, c) => n + c.dishes.length, 0);
export const dishById = new Map(categories.flatMap((c) => c.dishes.map((d) => [d.id, { ...d, category: c }] as const)));
export const dishImg = (d: Dish) => `dish-${d.img.replace(/\.[^.]+$/, "").toLowerCase()}`;
export const fromPrice = (c: Category) => Math.min(...c.dishes.map((d) => d.price));

/** Colour, cover photo and height of each book on the shelf. */
export const books: Record<string, { bg: string; fg: string; cover: string; alt: string; h: number }> = {
  breakfast: { bg: "#A5CD39", fg: "#06302D", cover: "big-brekky", alt: "Bali Big Brekky: yellow rice, corn fritter, sweet tempeh and sambal on a white plate", h: 100 },
  "lite-bites": { bg: "#5BC3BE", fg: "#06302D", cover: "dish-chicken-tacos", alt: "Chicken tacos with guacamole and lime", h: 95 },
  "side-dishes": { bg: "#EAF4F0", fg: "#06302D", cover: "dish-balsamic-zucchini", alt: "Grilled zucchini medallions with balsamic", h: 89 },
  salads: { bg: "#00726C", fg: "#FFFFFF", cover: "chicken-salad", alt: "Farm salad with seared chicken, avocado and edible flowers", h: 97 },
  soups: { bg: "#D8EA9F", fg: "#06302D", cover: "moringa-soup", alt: "Moringa soup in a wide white bowl with lime", h: 92 },
  sandwiches: { bg: "#5BC3BE", fg: "#06302D", cover: "cheese-sambal", alt: "Cheese Sambal sandwich stacked on a blue plate", h: 95 },
  "rice-noodles": { bg: "#A5CD39", fg: "#06302D", cover: "poke-bowl", alt: "Inamona poke bowl with seared tuna, edamame and broccoli", h: 90 },
  "omnivore-specials": { bg: "#00332F", fg: "#FFFFFF", cover: "sea-platter", alt: "Seafood platter with king prawns, tuna, squid and corn", h: 100 },
  sweets: { bg: "#BFE6E2", fg: "#06302D", cover: "cheesecake", alt: "Vegan cheesecake with mango sauce and mint", h: 90 },
  "smoothie-bowls": { bg: "#EAF4F0", fg: "#06302D", cover: "smoothie-bowl", alt: "Smoothie bowl swirled with dragon fruit and mango", h: 94 },
  "healthy-drinks": { bg: "#A5CD39", fg: "#06302D", cover: "healing-roots", alt: "Bottles of Healing Roots jamu on ice", h: 91 },
};
