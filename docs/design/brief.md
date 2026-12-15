# Herb Library redesign: design brief

Original site: herblibraryubud.com. Reviewed December 2026.

## The business

Herb Library ("Cuisine by Nature") is a plant-forward, all-day restaurant on Jl. Jembawan in Ubud, part of Jeevawasa. It opens daily from 7 AM to 11 PM. Besides the menu it sells evenings (live music, Balinese dance), experiences (cooking class, floating breakfast, high tea, romantic dinner) and group celebrations. It holds a Tripadvisor Travellers' Choice Best of the Best 2026 badge.

**Audience** (inferred from the content and photos, not from analytics): visitors to Ubud, wellness-minded diners, couples, and groups planning a celebration. Most need one of three things: what is on the menu and what it costs, what is on tonight, or how to book.

**Personality:** natural, colourful, playful, handmade. The restaurant has painted teal shelves, cloth-bound menus, jars of roots and woven lamps. The old site showed little of that.

## Problems on the original site

| Problem | Effect |
|---|---|
| A promotion pop-up covers the home page on load | The first view is an advert |
| The menu page is 22,393 px tall on desktop and 61,865 px on a phone, as equal cards | Finding a dish is slow |
| "Herb Library" is repeated above every heading and card | Noise, and the real headings lose weight |
| Body text is italic serif on dark teal | Hard to read |
| Three font families, none related to the logo lettering | The brand ends at the header |
| Every page uses the same dark teal with a centred title | Pages are hard to tell apart |
| Zooming is disabled on phones | Accessibility failure |
| Event videos are 22 to 54 MB each and show browser controls | Slow and unpolished |
| Spaced-letter buttons ("D I S C O V E R"), empty grid cells | Looks unfinished |

## Style choice

All 120 catalogue styles were scored with the weighted criteria; see [style-ranking.md](style-ranking.md). The scores are design judgement, not measurement.

- **Primary: #46 Tactile / Textural UI (90.6).** The place is already tactile. Spines, cloth, cards, tickets and drawers come from the room itself.
- **Complementary: #60 Typography-First Design (89.4).** The logo is a weight contrast, heavy HERB against hairline LIBRARY, and the content is an index of dishes, herbs and days.
- **Layout:** #68 Modular Design. **Interaction:** #71 Micro-interaction-Driven UI.

Considered and rejected: Biophilic (73.3), the obvious answer and the reason healthy cafes look alike; Contemporary Editorial (71.1), good for articles but too formal for this brand; Full-Bleed Image (70.0), because only some photos are large enough.

## The idea: a real library of herbs, on one page

Nine sections, each one screen on desktop. The seven between the shelf and the contact form are framed blocks on a light ground (mist `#EAF4F0`): 36 to 54px of space above and below each (`--air`), so two sections stand twice that apart, and a side margin that lines up with the logo. Inside a section, tiles meet at a 5px joint, the same gap as between two books. Text keeps its own padding inside a tile so nothing feels cramped.

| Section | What it does | How it arrives |
|---|---|---|
| Shelf | Each menu chapter is a book. The books open one by one, for one round, until a visitor chooses. On phones the shelf slides sideways. | Books rise, middle first |
| Menu | Chapters on the left, 117 dish cards that turn over to show the ingredients | Spines slide in, cards swing open |
| Ingredients | 33 names on a drum; the dishes that use the chosen one stand on a turning table. Both turn by themselves while on screen | Drum and table spin up together |
| Kitchen | Film, one sentence, four facts | Film opens as a circle, the sentence fills in word by word |
| Events | Opens on today's event, in Bali time | Film changes like a stage curtain |
| Offers | Two dated dinners as tickets, four daily offers. Tickets leave the day after their date. | Tiles swing from their top edge |
| Experiences | Four photos on one stage with an accordion | Photos change in eight turning slats |
| Celebrations | Two venues as a checkerboard, four group menus | Columns turn like pages |
| Contact | Booking form beside the terrace, sharing the last screen with the footer | Photo unrolls upwards |

## System

- **Type:** Hepta Slab only, chosen against ten other slabs as the closest to the logo lettering. Headings 300, names 650 and up, body 17 px.
- **Colour:** lime `#A5CD39` and aqua `#5BC3BE` from the logo, over the site's teal `#005D59` and darker teals. Text is ink `#06302D` or white. Photos have no tints or overlays.
- **Logo:** a vector trace of the client's own file, so it stays sharp at any size.
- **Motion:** GSAP brings sections in once and glides between them; Framer Motion handles choices. three.js draws the hero shelf and the kitchen bowl (see [motion-3d-spec.md](motion-3d-spec.md)). Nothing is pinned, nothing follows the cursor, and there are no play buttons, pause buttons or slide numbers. The vocabulary (masked headings, flips, slats, unveils) was studied on 14 reference sites and redrawn for books and shelves. Visitors who ask for reduced motion get still images.
- **Layout:** framed sections with equal space between them under a sticky header; the shelf and the contact section run edge to edge; the last section and the footer share one screen on desktop.
- **Pictures:** resized in advance, served as WebP in up to three widths, without Vercel's image service.
