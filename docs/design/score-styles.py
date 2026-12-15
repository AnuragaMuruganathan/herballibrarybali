"""Scores all 120 catalogue styles for Herb Library Ubud.
Digits per style, 0-9, in this order (weights in W):
brand, audience+trust, industry, content+journey, existing assets, memorability, a11y+performance
The digits are design judgements, not measurements."""
import sys
W = [25, 20, 15, 15, 10, 10, 5]
S = """Glassmorphism|3433324|Panels over food photos hurt price legibility
Claymorphism|4433345|Friendly, but reads as an app and not as a kitchen
Neumorphism|2322222|Weak contrast for menu text
Swiss / International Typographic|5666669|Very clear, but cooler than the brand
Brutalism|2223357|Hostile next to a slow-food welcome
Neo-Brutalism|4334467|Playful enough for "Ubud'rritos", too loud for a romantic dinner
Flat Design|4555437|Safe and forgettable
Material Design|2434228|App language
Editorial / Luxury Minimalism|5765645|Overused on past sites, hides the colour and playfulness
Ultra-Minimalism|3543338|Empties out a colourful place
Dark Luxury|4654555|Right for dinner, wrong for breakfast, and close to the current site
Organic Modernism|6775547|Good fit, overused default for wellness
Contemporary Editorial|6777656|Strong for photography and articles
Futuristic / Sci-Fi UI|0111053|No link to the brand
Surrealism|3323364|Distracts from menu and booking
3D / Spatial UI|3434352|Weight without a job to do
Aurora / Mesh Gradient UI|2322124|Generic
Cinematic Scrollytelling|5655664|Film footage exists, but guests come for a menu
Generative / Procedural Design|2222253|No content reason
Y2K / Retro-Futurism|1112144|Off brand
Vintage / Retro|5555556|Some link to painted wood, easily turns kitsch
Memphis Design|3323345|Colour fits, shapes do not
Hand-Drawn / Doodle UI|5655356|Warm, but there are no original drawings
Pixel Art / 8-Bit UI|1111044|Off brand
Skeuomorphism|6656563|A card catalogue is tempting, literal wood textures are not
Neubrutalism|4334467|See Neo-Brutalism
Bento Grid|5665547|Useful layout, common look
Bento Editorial|6776647|Good layout aid
Monochromatic UI|4544438|Loses the two-colour logo
Duotone|3433445|Spoils food colour
Maximalism|5455562|Colourful, works against menu clarity
Swiss Punk|2223355|Wrong attitude
Organic / Biomorphic UI|5654445|Blobs are a wellness cliche
Liquid UI|2322133|Effect only
Holographic UI|0111041|Off brand
Data-Dense Dashboard UI|1224026|117 dishes need order, not a dashboard
Editorial Brutalism|3434456|Too severe
Motion-First UI|4444553|Motion would lead, food should
Parallax Layering|4444443|Known overlap risk
Glass + 3D Hybrid|1211141|Off brand
Soft Minimalism|5665437|Calm but anonymous
Art Deco|3443345|Wrong period and mood
Bauhaus|3334456|Too geometric for herbs and joglo timber
Swiss Neo-Minimalism|4655439|Clear, generic
Collage UI|5555563|Lively, hurts scanning
Tactile / Textural UI|9887995|The place is already tactile: painted shelves, cloth-bound menus, jars, woven lamps
Isometric UI|1121143|Off brand
Retro Terminal UI|0011044|Off brand
High-Contrast Accessibility-First UI|5776459|A rule to apply everywhere, not a look
Adaptive / Contextual UI|5667466|Use it for tonight's event and expiring offers
Material You / Dynamic Color|2333226|App language
Fluent Design|1222125|App language
Atomic Design System|3334228|A method, not a look
Card-Based UI|4667436|The current site already shows 117 equal cards
Neumorphic Glass UI|1211121|Weak contrast
Frosted Glass UI|3433324|See Glassmorphism
Gradient Mesh Design|2322124|Generic
Liquid Glass UI|2322132|Effect only
Kinetic Typography|6555574|Nice in small doses: weight shift from the logo
Typography-First Design|8789898|Logo is a weight-contrast slab; the content is an index of dishes, herbs and days
Magazine Grid Layout|6776647|Good for articles and offers
Asymmetric Grid Design|5665556|Good for experiences
Split-Screen Layout|5665546|Already used by the current site
Full-Bleed Image Design|6776755|Good photos, only some are large enough
Immersive Full-Screen UI|4554554|Slows down menu lookups
One-Page Scrolling Design|3443337|Too much content for one page
Horizontal Scrolling UI|3434354|Hides dishes
Modular Design|6668658|Shelves and drawers are modules
Layered UI|3333343|Known overlap risk
Floating UI|3333243|The current pop-up and float button are part of the problem
Micro-interaction-Driven UI|6667566|Pulling a book, turning a card
Scroll-Triggered Animation Design|5555554|Light use only
Morphing UI|3333354|No reason in the content
Magnetic Interaction Design|2222143|Blocked by team rules
Cursor-Interactive Design|2222153|Blocked by team rules, no touch value
WebGL / Shader-Based Design|2222251|Heavy for travellers on mobile data
Particle-Based UI|1111141|Off brand
Liquid Distortion Effects|1111141|Distorts food
Kinetic Grid Design|3333343|Distracts
Parallax Storytelling|4444543|See Parallax Layering
Organic Shapes Design|5654446|See Biomorphic
Geometric Minimalism|4544446|Too neutral
Abstract Expressionism|2222253|Off brand
Avant-Garde Design|2222264|Wrong audience
Experimental Typography|4333464|Harms legibility
Neo-Retro Design|5555556|Possible, less specific
Cyberpunk UI|0001041|Off brand
Vaporwave|0001041|Off brand
Synthwave|0001041|Off brand
Gothic / Dark Editorial|2222344|Wrong mood
Art Nouveau|5544555|Leaf logo has a hint of it, the slab type does not
Mid-Century Modern|4554456|Wrong place
Scandinavian Minimalism|3554347|Wrong climate
Japanese Minimalism|3543346|Wrong culture
Wabi-Sabi Design|6665656|Fits the materials, too muted for this colour
Japandi Design|4654337|Overused, beige
Biophilic Design|7876646|Obvious choice, and why every healthy cafe looks the same
Earthy Minimalism|5775337|Brown palette fights teal and lime
Mediterranean Design|3443345|Wrong place
Coastal Minimalism|2432335|Wrong place
Luxury Editorial|4655545|Overused, too formal
High-Fashion Art Direction|2333354|Wrong audience
Monastic Minimalism|2443237|Too quiet
Soft UI|3433224|See Neumorphism
High-Contrast Brutalism|2223256|Too severe
Swiss Modernism|5666559|See Swiss
International Style|4555459|See Swiss
Corporate Minimalism|2534128|No personality
Enterprise UI|1324027|Wrong context
Government / Civic UI|1325129|Wrong context
Dashboard-Centric Design|1213025|Wrong context
Command-Center UI|0112033|Wrong context
Terminal / CLI-Inspired UI|0011044|Wrong context
Retro Computing UI|0011044|Wrong context
Industrial UI|1222135|Wrong material
Technical Blueprint Design|1222145|Wrong context
Wireframe Aesthetic|1112135|Looks unfinished
Blueprint / Schematic UI|1222145|Wrong context
Data Visualization-First Design|1224145|No data story
AI-Native Interface Design|0222033|Off brand"""
rows = []
for i, l in enumerate(S.split("\n"), 1):
    n, d, why = l.split("|")
    assert len(d) == 7, l
    rows.append((round(sum(w * int(c) for w, c in zip(W, d)) / 9, 1), i, n, d, why))
assert len(rows) == 120, len(rows)
rank = sorted(rows, key=lambda r: -r[0])
out = ["| Rank | # | Style | Brand 25 | Audience 20 | Industry 15 | Content 15 | Assets 10 | Memorable 10 | A11y/perf 5 | Score | Why |", "|" + "---|" * 12]
for k, (t, i, n, d, why) in enumerate(rank, 1):
    out.append(f"| {k} | {i} | {n} | " + " | ".join(d) + f" | **{t}** | {why} |")
open(sys.argv[1], "w", encoding="utf8").write("\n".join(out))
for r in rank[:12]: print(r[:3])
