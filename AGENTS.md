# Noah Hova site agent workflow

Challenge assumptions and report evidence plainly. A design score is a judgment, not proof of visual parity.

## Current scope

Keep the monospace design Noah chose (confirmed 2026-12-26): a single monospace column, `#` headings, the cobalt cross cursor, and the sculpture below the words. Do not restyle or replace Home or Projects unless Noah asks for that specifically; a request to publish or add something is not permission to change the layout.

Home shows @nohov’s automatically refreshed daily GitHub grid below the heading. Home text is only Noah's four bullet lines and the link row, with GitHub, X, LinkedIn and email icons on their own row under it. The AI/philosophy blurb lives on Patent (`/#patent`), a page laid out like a published patent with line diagrams and no photos; it must keep its visible "Not an actual patent" notice. Selecting Home text reveals image-sampled Queens colors. Display the whole sculpture without cropping and describe it accurately; Noah has not supplied a personal portrait. The icon pill has Personal, Patent and Agent tabs, can be dragged anywhere, and remembers its place (`src/editions.css`, `src/pill.js`). Keep Projects and the standalone AI-readable `/ai.html` and `/llms.txt` reachable. Project claims must come from public sources and distinguish prototypes from finished work.

Publishing: noahhova.com is the Cloudflare Pages project `noahhova`, uploaded by hand from `dist` with `--branch codex/site-progression`. A GitHub push does not update it.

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
3. **Independent QA (read-only):** review the implemented version without editing it. Run `npm test`; inspect desktop and 320–440px iPhone-sized views; check the text-selection reveal and clearing, keyboard access, links, overflow, deep links and Back, factual project copy, AI page without JavaScript, and console errors. Report evidence and scores for composition, iPhone layout, interaction, accessibility/performance, and project credibility. Identify every term below 9.5 with a reproducible issue.

Sequence: critic → implementer → independent QA → implementer fixes → independent QA retest. Keep source edits with the implementer so review stays independent. Work on the current `codex/` branch unless Noah requests another branch. No external push or deployment is implied by local review. When Noah explicitly requests publication, commit, check, and push each completed decision separately; do not batch decisions into one push or rewrite published history to simulate earlier pushes.

## Measurable release gates

- Home and Projects each show one visible main view, and every visible link has a working destination.
- `/#projects` and `/ai.html` open directly; Home and browser Back work. The AI page is readable without JavaScript and `/llms.txt` resolves.
- Home is white by default. Selecting even a few characters of the list reveals varied Queens colors only in the selection; unselected text and space remain white. Clearing selection restores the page. Keyboard users can focus the list, press Enter to reveal, and Escape to clear. The text stays readable and still, with no wipe or stagger.
- No clipped title, copy, or contact controls and no horizontal overflow at 320×568, 375×667, 390×844, 430×932, 440×956, tablet, and desktop sizes.
- Primary phone navigation, contact, and project links are at least 44×44 CSS pixels, allowing one pixel for rounding.
- Production build and Chromium, Firefox, and WebKit browser tests pass with no page errors.

The Shopify Editions reference can inform visual direction. Do not claim Shopify 3D or pixel parity from these checks.

## Physical phone testing

During site development, use Tailscale Serve to check the running Vite site on Noah's iPhone when the phone is available. Start `npm run dev`, use the port Vite prints with `tailscale serve <port>`, and open the private `https://...ts.net` URL on the phone. Check Home, text selection, Projects, and `/ai.html`, navigation, and contact links. Keep the browser viewport tests above; report when a physical phone check was not possible. Use Funnel only when Noah asks for a public preview.
