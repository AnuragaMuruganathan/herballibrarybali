export const site = {
  name: "Herb Library",
  tagline: "Cuisine by Nature",
  // Set NEXT_PUBLIC_SITE_URL in production so canonical and sharing links are right.
  // Vercel fills in the project's own address. Set NEXT_PUBLIC_SITE_URL once the site has its final domain.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  phone: "+62 811 3893 213",
  phoneHref: "tel:+628113893213",
  whatsapp: "628113893213",
  email: "experience@herblibraryubud.com",
  address: "Jl. Jembawan, Ubud, Gianyar, Bali 80571",
  hours: "7 AM to 11 PM",
  maps: "https://www.google.com/maps/dir/?api=1&destination=Herb+Library+Bali+Jl.+Jembawan+Ubud",
  mapEmbed: "https://www.google.com/maps?q=Herb+Library+Bali,+Jl.+Jembawan,+Ubud&ll=-8.5099788,115.2668399&z=16&output=embed",
  onlineBooking: "https://letsumai.com/widget/herb-library",
  instagram: "https://www.instagram.com/herblibrarybali/",
  facebook: "https://www.facebook.com/herblibrarybali",
  jeevawasa: "https://jeevawasa.com/",
};

export const nav = [
  { id: "menu", label: "Menu" },
  { id: "ingredients", label: "Ingredients" },
  { id: "kitchen", label: "Kitchen" },
  { id: "events", label: "Events" },
  { id: "offers", label: "Offers" },
  { id: "experiences", label: "Experiences" },
  { id: "celebrations", label: "Celebrations" },
  { id: "contact", label: "Contact" },
];

export const whatsapp = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const idr = (n: number) => `IDR ${n.toLocaleString("en-US")}`;

/** Address of a section. Written from the root so it also works on the 404 page. */
export const at = (id: string) => `/#${id}`;
