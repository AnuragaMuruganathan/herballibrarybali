# Herb Library

One-page website for Herb Library, Ubud. Next.js 16 (App Router), TypeScript, Tailwind CSS 4, GSAP, Framer Motion and three.js. The page is prerendered.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

Set `NEXT_PUBLIC_SITE_URL` (for example `https://www.example.com`) when building for production. The sitemap and sharing images use it.

## Where to change things

| Change | File |
|---|---|
| Dishes, prices, descriptions | `src/data/menu.json` |
| Which dishes an ingredient lists | `src/data/herbs.json` |
| Nights, offers, experiences, venues, group menus | `src/lib/content.ts` |
| Phone, email, hours, booking links, navigation | `src/lib/site.ts` |
| Colours, type, the space between sections (`--air`), the 5px joint, footer height | `src/app/globals.css` |
| How sections arrive on screen | `src/components/Motion.tsx` |
| The 3D shelf and the 3D bowl | `src/three/` |
| Redirects from older addresses | `next.config.ts` |

Dated dinners (`dinners` in `content.ts`) leave the page the day after their date. The daily offers then take the full width.

Open a menu chapter directly with `/?chapter=soups#menu`.

## Pictures

`images.unoptimized` is on, so Vercel's image service is never used. Every size is made in advance:

```bash
node scripts/images.mjs <folder with the original pictures>
```

The folder needs `places/` and `dishes/`. The originals are in `_archive/multi-page-version.zip`, under `public/images`. The script rewrites `public/img` and `src/data/images.json`. To add a picture, put the original in the folder, list it in the script and run it again.

`_archive/`, `qa/`, `audit/`, `docs/` and `scripts/` are not uploaded to Vercel. `_archive/` also stays out of git, so keep a copy of it.

## 3D

The ingredients section is made of CSS 3D boxes, not WebGL: a drum of 33 names and a turning table with eight standing cards (`src/components/HerbIndex.tsx`, turned by `useRotor.ts`, shaped in `globals.css` under "Ingredients"). It turns by itself while on screen, waits while the pointer rests on the drum or the front card, and stops when someone turns the table by hand. With reduced motion it stays still and choices show at once.

Two WebGL scenes: the hero shelf (`src/three/shelf.ts`) and the bowl in the kitchen section (`src/three/bowl.ts`). Both are built in code, so there are no model files. The HTML shelf and the flat logo mark are complete without them and stay on screen when a visitor asks for reduced motion, saves data, has no graphics card or uses a device that is too slow. The books follow the size and place of the HTML buttons, so change the layout in `globals.css`, not in the scene.

`src/three/stage.ts` is adapted from [brief2motion](https://github.com/qualixar/brief2motion) (MIT, notice in `src/three/LICENSE-brief2motion`). Plan and results: [docs/design/motion-3d-spec.md](docs/design/motion-3d-spec.md).

## How booking works

There is no server-side form handling. The booking form opens WhatsApp with the details filled in.

Design decisions are in [docs/design/brief.md](docs/design/brief.md).
