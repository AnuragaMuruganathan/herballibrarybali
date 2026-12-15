import type { Metadata, Viewport } from "next";
import { Hepta_Slab } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Motion } from "@/components/Motion";
import { ReserveProvider } from "@/components/Reserve";
import { site } from "@/lib/site";

const hepta = Hepta_Slab({ subsets: ["latin", "latin-ext"], variable: "--font-hepta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Herb Library | Plant-based all-day restaurant in Ubud, Bali", template: "%s | Herb Library, Ubud" },
  description: "Plant-based, all-day dining on Jl. Jembawan in Ubud, with sustainably sourced fish and chicken. Live music or dance every night. Open daily, 7 AM to 11 PM.",
  openGraph: { siteName: "Herb Library", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#004743" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: site.name,
  slogan: site.tagline,
  url: site.url,
  telephone: site.phone,
  email: site.email,
  image: `${site.url}/img/reading-shelf-1500.webp`,
  menu: `${site.url}/#menu`,
  acceptsReservations: true,
  address: { "@type": "PostalAddress", streetAddress: "Jl. Jembawan", addressLocality: "Ubud", addressRegion: "Bali", postalCode: "80571", addressCountry: "ID" },
  geo: { "@type": "GeoCoordinates", latitude: -8.5099788, longitude: 115.2668399 },
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "07:00", closes: "23:00" },
  sameAs: [site.instagram, site.facebook],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hepta.variable}>
      <body>
        <a href="#main" className="absolute left-3 top-3 z-50 -translate-y-24 rounded bg-lime px-4 py-3 font-semibold text-ink focus:translate-y-0">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <ReserveProvider>
          <Motion>
            <Header />
            <main id="main">{children}</main>
            <Footer />
          </Motion>
        </ReserveProvider>
      </body>
    </html>
  );
}
