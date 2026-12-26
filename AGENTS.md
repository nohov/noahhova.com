# Noah Hova site agent workflow

Challenge assumptions and report evidence plainly. A design score is a judgment, not proof of visual parity.

## Current scope

Build a words-first white Home in a light Linear style (Noah's direction, 2026-12-21): one ink, grey text steps, 1px lines, small mono labels, no shadows or decorative cards. A floating icon pill with Personal, Patent and Agent tabs starts at the top of every page. It can be dragged anywhere, moved with Shift and the arrow keys, and remembers its place (`public/editions.css`, `src/pill.js`). Home has no other header: name, compact links, a short bulleted intro, then a separate AI/philosophy blurb in muted grey, followed on phones by the approved 5:7 cobalt engraving. From 1080px wide, the engraving holds still in a left column beside the reading column. Display the whole image without cropping and describe it accurately as a sculpture; Noah has not supplied a personal portrait. Keep both paragraphs close with matching type size and width. The Queens text-selection reveal is removed for now at Noah's request; its image assets stay in `src/assets/background-variants/` in case it returns. Projects is a list of dense rows: name, mono status label, one-line description, and a link where a public destination exists. Patent (`/#patent`) presents the same public facts laid out like a published patent: front page, drawing sheets, then a two-column specification. Black serif type and line diagrams only, no photos or sculpture. Noah is the invention: the title, abstract, FIG. 1 and every claim name Noah. Machine learning and math lead; equities, Respeak and other projects follow. It must keep its visible "Not an actual patent" notice. Keep Projects, Patent and the standalone AI-readable `/ai.html` and `/llms.txt` reachable. Project claims must come from public sources and distinguish prototypes from finished work.

Site structure: technical writing lives on Bear Blog at `https://noahhova.bearblog.dev`. Add a Writing link to Home, `/ai.html`, and `/llms.txt` only once that URL returns 200. The portfolio will become a separate WebGPU site that Noah is building: a 3D version of his room. Keep Projects as the accessible 2D list. Do not build 3D in this repo. Add a link to the room once it has a URL.

## Design toolchain

Run these in order for any new visual work:

1. **Cosmos moodboard (visual direction):** use the `cosmos` MCP server (`cosmos-mcp`, unofficial; uses the private cosmos.so API). Search and view images without signing in. To save boards, Noah runs `pbpaste | npx -y cosmos-mcp@0.2.0 login` in a terminal with his own token. Never paste the token into chat or commit it.
2. **Design guidelines:** the `ui-ux-pro-max` skill (with `design` and `design-system`) turns the approved moodboard into tokens, type, color, and layout rules. In Claude Code, run `/ui-ux-pro-max:design`.
3. **Details and motion:** the `emil-design-eng` skill reviews easing, duration, interruptibility, and reduced-motion handling.
4. **Behaviors:** build interactive components from UI SDK behaviors (`@ui-sdk/react` and `@ui-sdk/core`, pinned beta versions). Before using ui-sdk, follow the `ui-sdk` skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it. The skill that matches the installed version is at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`.

Design work starts with a written spec that Noah approves before anything is built.

## Roles and handoffs

1. **Visual critic (read-only):** inspect the current site and any reference. Report composition, content, navigation, and mobile gaps with concrete observations and suggested acceptance checks. Do not edit files.
2. **Implementer (single writer):** own source, styles, and acceptance tests. Resolve the critic's findings, run `npm test`, and provide the exact changed files for review.
3. **Independent QA (read-only):** review the implemented version without editing it. Run `npm test`; inspect desktop and 320–440px iPhone-sized views; check keyboard access, links, overflow, deep links and Back, factual project copy, AI page without JavaScript, and console errors. Report evidence and scores for composition, iPhone layout, interaction, accessibility/performance, and project credibility. Identify every term below 9.5 with a reproducible issue.

Sequence: critic → implementer → independent QA → implementer fixes → independent QA retest. Keep source edits with the implementer so review stays independent. Work on the current `codex/` branch unless Noah requests another branch. No external push or deployment is implied by local review. When Noah explicitly requests publication, commit, check, and push each completed decision separately; do not batch decisions into one push or rewrite published history to simulate earlier pushes.

## Measurable release gates

- Home and Projects each show one visible main view, and every visible link has a working destination.
- `/#projects` and `/ai.html` open directly; Home and browser Back work. The AI page is readable without JavaScript and `/llms.txt` resolves.
- Home is white by default with no Queens reveal markup. Text selection uses the normal light cobalt highlight.
- No clipped title, copy, or contact controls and no horizontal overflow at 320×568, 375×667, 390×844, 430×932, 440×956, tablet, and desktop sizes.
- Primary phone navigation, contact, and project links are at least 44×44 CSS pixels, allowing one pixel for rounding.
- Production build and Chromium, Firefox, and WebKit browser tests pass with no page errors.

The Shopify Editions reference can inform visual direction. Do not claim Shopify 3D or pixel parity from these checks.

## Physical phone testing

During site development, use Tailscale Serve to check the running Vite site on Noah's iPhone when the phone is available. Start `npm run dev`, use the port Vite prints with `tailscale serve <port>`, and open the private `https://...ts.net` URL on the phone. Check Home, text selection, Projects, and `/ai.html`, navigation, and contact links. Keep the browser viewport tests above; report when a physical phone check was not possible. Use Funnel only when Noah asks for a public preview.
