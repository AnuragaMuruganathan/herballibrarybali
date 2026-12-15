# 3D motion spec

Method: brief2motion 1.1.0 (MIT): route, spec, build, check, fix. Stack: three.js 0.187.0, bundled, on top of the existing GSAP layer.
React Three Fiber is not used: two small scenes do not repay its extra weight.

The one thing to remember: the menu is a real shelf of books.

## Scenes

| Scene | What moves | Why | Cue | Reduced motion, no WebGL, no JavaScript |
|---|---|---|---|---|
| Hero shelf | The flat shelf gains depth. A book slides out, turns and shows its dish; its neighbours close up. Scrolling lowers the eye line. | Choosing a chapter is pulling out a book | load, click, hover, scroll | The flat shelf, fully working |
| Kitchen bowl | The logo's six leaves fall into the logo's bowl and the mark turns | Herbs arrive from the farm and become the dish | scroll through the section | The flat logo mark |

## Rules

- No pinning, no cursor following, nothing moves for ever. A scene draws only while something is changing.
- three.js loads after the page has loaded, and only when motion is allowed and WebGL 2 works.
- Books and bowl are built in code: no model files. Covers reuse the dish photos already on the page.
- The buttons, links and text stay HTML. The canvas is `aria-hidden`.
- Pixel ratio capped at 2. Lost context falls back to the flat version.
- One exception to the skill's budget advice: the shelf uses one shadow map, because the shadow of the open book on its neighbours gives the depth. It is redrawn only while a book moves.

## Done when

1. Books line up with their buttons to the pixel at 1440, 1280, 1024, 390 and 1920 wide.
2. p95 frame time is 20 ms or less on desktop and 40 ms or less on the emulated phone.
3. With WebGL off or reduced motion on, the flat shelf and flat mark show and three.js is not downloaded (reduced motion).
4. Site QA gate: 0 FAIL. Accessibility scan: 0 violations. Console: 0 errors.
5. First-view JavaScript does not grow by more than 5 KB; `public/` does not grow.

## Result (15 to 16 December 2026, production build on localhost)

| Check | Result |
|---|---|
| 1. Books line up with buttons | Yes, at all five sizes plus 320 and 768. Every cover link can be clicked |
| 2. Frame time | Not proven. The test computer was 65 to 80% busy. With and without the 3D, desktop scrolling measured the same (p95 about 33 ms). The slowed-down phone measured 100 to 230 ms either way. Measure again on a quiet computer and on a real phone |
| 3. Fallbacks | Flat version shown with reduced motion, WebGL off, software-only graphics, lost graphics context and JavaScript off |
| 4. QA gate, accessibility, console | 0 FAIL with the 3D and 0 FAIL on the flat version, 0 violations, 0 errors |
| 5. Weight | 3D code is about 148 KB compressed, fetched after the page has loaded. `public/` unchanged |

Fixed on the way: cards and slats outside the window are no longer rendered, which roughly tripled the phone frame count in the scroll test.

The brief2motion checker also fails three items that the 3D did not cause:
the 1.5 MiB page limit (the site's videos), frame time (above), and the contrast of the selected day in Events.
That last one is a false alarm: the checker does not see the lime tile behind the text.
