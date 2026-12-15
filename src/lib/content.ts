export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** Monday first; `d` matches Date.getDay(). */
export const week: { d: Day; name: string; event: string }[] = [
  { d: 1, name: "Monday", event: "acoustic" },
  { d: 2, name: "Tuesday", event: "latin" },
  { d: 3, name: "Wednesday", event: "latin" },
  { d: 4, name: "Thursday", event: "jazz" },
  { d: 5, name: "Friday", event: "cultural" },
  { d: 6, name: "Saturday", event: "acoustic" },
  { d: 0, name: "Sunday", event: "acoustic" },
];

export type Night = { id: string; name: string; time: string; text: string };
export const nights: Record<string, Night> = {
  acoustic: { id: "acoustic", name: "Acoustic Night", time: "7:30 PM", text: "Live acoustic songs with the full dinner menu." },
  latin: { id: "latin", name: "Latin Night", time: "8:00 PM", text: "Dance with Made Lasia between courses." },
  jazz: { id: "jazz", name: "Ubud Jazz Night", time: "7:30 PM", text: "Voice, guitar and our signature dishes." },
  cultural: { id: "cultural", name: "Cultural Dinner", time: "7:30 PM", text: "Dinner with a traditional Balinese dance." },
};

/** Dinners on one date. Each one leaves the page the day after it happens. */
export const dinners = [
  { id: "christmas", name: "A Joyous Christmas Feast", img: "christmas", alt: "Christmas table with roast chicken, wine and fir branches", price: "IDR 450,000++ per person", text: "Festive buffet and live acoustic music.", iso: "2026-12-24", day: "24", month: "December" },
  { id: "new-year", name: "A Flavorful New Year’s Eve", img: "new-year", alt: "New Year’s Eve table with grilled seafood, satay and wine", price: "IDR 550,000++ per person", text: "BBQ, Barong dance, a glass of wine.", iso: "2026-12-31", day: "31", month: "December" },
];

export const regulars = [
  { id: "botanical-bbq", name: "Botanical BBQ Night", img: "botanical-bbq", alt: "Balinese dancer performing on the restaurant stage at night", price: "IDR 250,000++", when: "Thursdays from 7 PM" },
  { id: "brunch", name: "Brunch Special", img: "brunch", alt: "Board of small brunch bites on a green table", price: "From IDR 85,000", when: "Daily, 10 AM to 2 PM" },
  { id: "cloud-matcha", name: "Cloud Matcha", img: "cloud-matcha", alt: "Three cloud matcha drinks in tall glasses", price: "IDR 56,000++", when: "Pink, coconut or caramel" },
  { id: "protein-balance", name: "Protein Balance", img: "protein-series", alt: "Protein dishes in bowls with bread and tomatoes", price: "From IDR 90,000", when: "Fish, chicken or red bean" },
];

export const experiences = [
  { id: "cooking-class", name: "Balinese cooking class", price: "IDR 650,000++ per person", img: "cooking-class", alt: "Guests cooking with the chef in the garden kitchen", text: "Cook with our chef and keep the recipes. Add a morning market visit for IDR 100,000++." },
  { id: "floating-breakfast", name: "Floating breakfast", price: "IDR 550,000++ per tray", img: "floating-breakfast", alt: "Guest in the pool beside a crescent-shaped floating breakfast tray", text: "Served in the infinity pool, facing the jungle, with sparkling wine." },
  { id: "high-tea", name: "Heavenly high tea", price: "IDR 220,000++ per couple", img: "high-tea", alt: "Guest pouring tea beside a tall bamboo stand of small bites", text: "Twelve sweet and savoury bites with special teas and coffees." },
  { id: "romantic-dinner", name: "Romantic dinner", price: "IDR 1,600,000++ per couple", img: "romantic-dinner", alt: "Couple raising glasses over a candlelit table", text: "Five courses by the pool, with candles and fresh flowers." },
];

export const kitchen = [
  { name: "Made to order", text: "Cooked once you choose. Nothing is deep-fried." },
  { name: "Clean water", text: "Treated to drinking quality and tested every month." },
  { name: "No waste", text: "Leftovers become compost and eco enzyme." },
  { name: "Local hands", text: "Balinese farmers, staff, musicians and dancers." },
];

export const venues = [
  { id: "herb-library", name: "Herb Library", guests: 30, img: "green-table-wide", alt: "Long green table laid for a group under woven lamps", text: "A semi-outdoor joglo in warm timber.", pdf: "/docs/herblibrary-celebrations.pdf" },
  { id: "yoga-bale", name: "Yoga Bale", guests: 50, img: "yoga-bale-wide", alt: "Very long wooden table with hydrangeas in the open-air Yoga Bale", text: "An open-air hall with jungle views.", pdf: "/docs/yoga-bale-celebrations.pdf" },
];

export const groupMenus = [
  { id: "a", name: "Course menu A", price: "IDR 275,000++", courses: "Oceania Bowl, Moringa Superfood, Ubudian Favourite Rice Bowl, Coco Lime Pie" },
  { id: "b", name: "Course menu B", price: "IDR 325,000++", courses: "Meanest, Greenest, Yellow Pumpkin, Inamona Poke Bowl, Chocolate Fudge Brownies" },
  { id: "buffet", name: "Buffet", price: "IDR 300,000++", courses: "Salad bar, Hainan rice, butter chicken, a BBQ of tuna, prawns and tempe, and three cakes" },
  { id: "carte", name: "À la carte", price: "From IDR 150,000", courses: "Everyone orders from the full menu" },
];
