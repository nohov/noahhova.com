# White site acceptance

The current branch presents a narrow Home with Noah's approved cobalt engraving from GitHub, compact Projects and Contact links, a general personal intro, and a separate AI/philosophy blurb, plus four public projects and a standalone AI-readable profile at `/ai.html`. The image is a dithered sculpture, not a personal portrait. Browsers that support AVIF receive a 248 KB version; the original PNG remains the fallback. Selecting text in either paragraph reveals sampled Queens colors only in the selected characters. Contact uses a mailto link. The AI page uses semantic HTML and JSON-LD, and `/llms.txt` offers a plain-text summary.

Project descriptions are based on the public [ScavScrap README](https://github.com/nohov/Sightcuit/blob/main/README.md), [Deep-ML README](https://github.com/nohov/deep-ml/blob/main/README.md), [door-chain prototype README](https://github.com/nohov/smart-door-chain-release/blob/main/README.md), and [site repository](https://github.com/nohov/noahhova.com). The ScavScrap guide remains planned. The door-chain release has not been physically fitted or security tested.

Run `npm test`. It builds the production site and checks Chromium, Firefox, and WebKit at phone and desktop widths. Checks cover the white default, the full 1080×1512 image, one visible Home view, no horizontal overflow, 44px controls, Projects and Contact destinations, selection colors in both paragraphs, and an AI profile readable without JavaScript. An independent reviewer also inspects screenshots, keyboard/touch selection, link destinations, and page errors. Physical iPhone selection behavior remains to be verified when the phone is available.

## Physical phone check

Use Tailscale Serve for a private iPhone preview when Noah's phone is available. Check Home, long-press text selection, Projects, and AI, including touch targets and contact links. Do not use Funnel without a request for a public preview. Record when a physical phone check was unavailable.

## Previous white-layout QA, November 15, 2026

The following scores describe the previous Home with Human / AI cards, before the portrait-first redesign. They are retained for history and do not validate the current layout.

| Term | Score / 10 |
| --- | ---: |
| Composition | 9.5 |
| iPhone layout | 9.5 |
| Interaction | 9.5 |
| Accessibility and performance | 9.5 |
| Project credibility | 9.5 |

The physical iPhone check was unavailable: Tailscale showed the iOS device offline. Browser viewport tests are not a substitute for that check.
