# Design spec: noahhova.com and room handoff

Status: approved by Noah on 2026-12-12, with the recommended answer to every decision in section 7.

Sources:
- Cosmos board: https://www.cosmos.so/nohov/noahhova-com (private, 34 images). Element ids below refer to it.
- The `ui-ux-pro-max` design-system output. It was run with the query "personal portfolio editorial minimal print halftone", variance 3, motion 2 and density 3.
- `emil-design-eng`, for the motion rules.
- The current `src/styles.css` and `AGENTS.md` release gates.

## Control preference (2026-12-21)

Noah selected **Floating** for the edition switch. Use it as the reference for similar compact controls on this site. Keep the surrounding page flat and typographic. Use a soft rectangle with nested corners, a fine ink outline, a short centered divider and monochrome outline icons. Give the active choice a white surface with a slight lift over a cool gray track. Reserve shadows for the control.

The reference in [editions.css](../public/editions.css) uses a 168 by 40 px track for three tabs (personal site, patent, agent profile), 12 px outer corners, about 4 px of inset, an 8 px inner radius and 18 px icons. Keep tap targets at least 44 px tall. Respect reduced motion and retain a visible keyboard focus ring.

## 1. Direction

The site is a printed page, not an app: one ink, white paper, and color only as a reward.

- **Ink:** cobalt halftone and cyanotype sculpture, engraving and hands.
  - Board: 401060967, 1757068947, 98267399, 305803133, 948956014, 899932347.
  - The raised hand in the current sculpture recurs in 305803133 and 948956014. That makes it the site's motif.
- **Paper:** white, generous margins, small type, no chrome. Board: 1630991567, 1966067787, 36356989.
- **Reward:** Queens street color. It appears only where the visitor acts, as in the existing selection reveal.
  - Board: 2018119862, 1632524163, 1190217485, 2018094013, 636274118, 1427896933.
  - 1427896933 is the bridge: a halftone face printed in Queens red instead of cobalt.
- **Depth:** the room. It is 3D, but rendered in the same print language, a dithered or halftone post-process in cobalt. It should not be a photoreal or lamp-lit game scene.
  - Board: 1318577360 and 790758327 (dithered interiors), 1384882248 (dithered sphere), 1905377385 (cobalt object), 973570341 and 2069361215 (real objects on a shelf).

### Taken from and rejected from the ui-ux-pro-max output

| Recommendation | Decision | Why |
|---|---|---|
| Minimalism and Swiss style, contrast at least 4.5:1, visible focus, reduced motion | **Keep** | Matches the board and the release gates |
| Scroll-triggered storytelling pattern with chapter colors | **Reject** | Home is one short view. `AGENTS.md` requires text that is "readable and still, with no wipe or stagger". |
| GSAP scroll reveal | **Reject** | Same rule. It would also be a new dependency for one effect. |
| Archivo and Space Grotesk fonts | **Reject** | Two web font requests would change the approved look. The current Helvetica Neue stack is already Swiss and loads nothing. |
| Monochrome palette with a `#2563EB` blue accent | **Adapt** | Use the existing cobalt `#263caf` as the one accent, so the site keeps one ink |

## 2. Tokens (system level)

Colors, font and measure are CSS custom properties in `:root` of `src/styles.css`. Components never use raw hex values. Type scale and spacing are documented values used directly. `--ease-out` gets defined the first time something needs it. The room site copies the same values.

| Token | Value | Use | Contrast on white |
|---|---|---|---|
| `--paper` | `#ffffff` | Page | — |
| `--ink` | `#20232b` | Body text | 15.7:1 |
| `--cobalt` | `#263caf` | Focus ring, the single accent, the room's ink | 8.9:1 |
| `--queens` | sampled per character from `queens-desktop.jpg` and darkened until luminance is at most 0.18 | Selected text only | at least 4.57:1, enforced by the existing clamp |
| `--font` | `"Helvetica Neue", Helvetica, Arial, sans-serif` | Everything | — |
| Type scale | 18 / 21 / 26 / 34 px | Body (mobile) / body / name / page title | — |
| Measure | `min(100% - 40px, 560px)` | Every column | — |
| Space | 4 / 8 / 12 / 20 / 36 / 80 px | Gaps, sections, bottom margin | — |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Rare UI feedback only | — |

These are the values the site already used. Naming them changed no rendered output.

## 3. Motion (from emil-design-eng)

The default is no motion. The site should read like paper.

| Interaction | Decision | Rule |
|---|---|---|
| Text selection reveal | Instant, through native `::selection`, with no transition | It repeats many times per visit, and keyboard-triggered actions are never animated |
| Hover and focus on links | Underline appears instantly, gated behind `@media (hover: hover) and (pointer: fine)` | Hover feedback that happens tens of times a day gets drastically reduced or removed |
| Home ↔ Projects switch | No transition | Changing the hash is navigation; a cut reads as print |
| Pressing a link | No scale | Scaling text links distorts the type; underline and focus are enough |
| Reduced motion | No change needed on the site. The room uses cuts instead of camera moves. | Reduced motion means fewer and gentler animations, not zero |

## 4. Behaviors (UI SDK)

- **On noahhova.com:**
  - Nothing needs UI SDK today. The selection reveal is native text selection plus Enter and Escape, and no ui-sdk behavior covers it, so it stays as it is.
  - Rule: any new interactive component on this site must be composed from `@ui-sdk/react` or `@ui-sdk/core` behaviors. Examples would be a writing list with typeahead or a project filter.
  - Don't add a ui-sdk component just to use the library.
- **In the room** (the separate repo), these behaviors are the contract:
  - `createRovingFocus` and `spatialMove`: arrow keys move focus between objects in the room. Each focusable object has an accessible name.
  - `createPopup` and `bindLayer`: an object's detail panel, which closes with Escape and on an outside click, and returns focus to the object.
  - `keepFocus`: focus is trapped while the panel is modal.
  - Optional `createViewport`: pan and zoom, if the camera is free to move.

## 5. Pages

### Home: the "Margin" layout (picked by Noah from three prototypes on 2026-12-12)
- **Order in the page and for screen readers:** name → links → intro → AI and philosophy paragraph → sculpture.
- **Below 1080px:**
  - The name is 34px with -0.035em tracking, the same as the Projects title.
  - The sculpture comes after the words at 72% of the column width, centered and uncropped.
- **From 1080px:** a 1000px grid, with the sculpture in a 360px left column that holds still (sticky) and a 560px reading column on the right. The reading column never gets narrower as the window gets wider.
- Links, after the changes below: GitHub · Contact · Projects · **Writing** · AI profile · **Room**.
  - **Writing** → `https://noahhova.bearblog.dev`, added only once it returns 200. Right now it returns 404.
  - **Room** → the room URL, added only once the room has a URL.
- Phone check: at 320px, six links wrap to two rows. Every link stays at least 44×44 CSS pixels and nothing overflows horizontally.

### Projects (exists; keep)
- This is the accessible 2D portfolio and the no-WebGPU fallback for the room.
  - Each project in the room links to the same public source as its article here.
  - Project claims stay factual and sourced, and keep the prototype labels.

### Writing (external, Bear Blog)
- Title "Noah Hova". The Bear nav links back to `https://noahhova.com`.
- If Bear's theme CSS is available on the free plan, set:
  - `--paper` background, `--ink` text, `--font`, links in `--cobalt`
  - a 560px measure
- Add a Writing entry to `/ai.html` and `/llms.txt`, under the same 200 rule as the Home link.

### Room (separate WebGPU site; handoff only)
- **Stack:** React with `@react-three/fiber` 9.8.2 and three 0.187.0, pinned. Use `WebGPURenderer` from `three/webgpu`. It falls back to WebGL2 by itself.
- **Look:** a halftone or dither pass in cobalt on paper white, written in TSL.
  - Objects are real things from the room, as in board images 973570341 and 2069361215.
  - A focused object prints in a Queens color instead of cobalt. This is the same reward rule as on the site.
- **Fallbacks:**
  - No WebGPU and no WebGL2, a reduced-motion preference, or a "View as list" choice all link to `https://noahhova.com/#projects`.
  - Text and links are real DOM elements, not text painted into the canvas.
- **Budget:** the first frame renders in under 2.5s on an iPhone over 4G, and the page stays usable at 320px.

## 6. Acceptance for this spec's site changes

1. `npm test` passes in Chromium, Firefox and WebKit.
2. The Writing link appears only after `curl` returns 200 for the Bear URL. The same goes for the Room link and its URL.
3. Every visible link works, is at least 44×44 CSS pixels, and causes no horizontal overflow at 320, 375, 390, 430 and 440px widths, on tablet and on desktop.
4. `/ai.html` and `/llms.txt` list Writing and the Room once each is live, and `/ai.html` stays readable without JavaScript.
5. Every color in `src/styles.css` comes from a token. A grep for raw hex outside `:root` returns nothing.

## 7. Decisions for Noah

1. The room is rendered in the print language, cobalt halftone on white. **Approved.**
2. Queens color stays a reward: selected text on the site, and the focused object in the room. **Approved.**
3. Keep Helvetica Neue and no web fonts. **Approved.**
