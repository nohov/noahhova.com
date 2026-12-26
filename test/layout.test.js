import test from "node:test";
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { build, createServer } from "vite";

const sizes = [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 }, { width: 430, height: 932 }, { width: 440, height: 956 }, { width: 768, height: 1024 }, { width: 899, height: 900 }, { width: 900, height: 900 }, { width: 1079, height: 900 }, { width: 1080, height: 900 }, { width: 1440, height: 900 }];

test("words-first Home and Projects stay simple and usable", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  try {
    for (const type of [chromium, firefox, webkit]) {
      const browser = await type.launch();
      try {
        const page = await browser.newPage();
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        let lastCopyWidth = 0;
        for (const size of sizes) {
          await page.setViewportSize(size);
          await page.goto(base);
          await page.locator(".portrait").waitFor();
          await page.locator(".portrait").evaluate(img => img.decode());
          const home = await page.evaluate(() => ({
            sectionCount: document.querySelectorAll("main section").length,
            width: document.documentElement.scrollWidth,
            frame: document.querySelector(".portrait-frame").getBoundingClientRect().toJSON(),
            homeBackground: getComputedStyle(document.querySelector(".home")).backgroundColor,
            pageBackground: getComputedStyle(document.documentElement).backgroundColor,
            copyBackground: getComputedStyle(document.querySelector(".copy-block")).backgroundColor,
            nestedSheetCount: document.querySelectorAll(".home-sheet").length,
            frameInset: parseFloat(getComputedStyle(document.querySelector(".portrait-frame")).paddingLeft),
            portrait: document.querySelector(".portrait").getBoundingClientRect().toJSON(),
            intro: document.querySelector(".intro").getBoundingClientRect().toJSON(),
            bio: document.querySelector(".bio").getBoundingClientRect().toJSON(),
            heading: document.querySelector("#home-title").getBoundingClientRect().toJSON(),
            headingSize: parseFloat(getComputedStyle(document.querySelector("#home-title")).fontSize),
            introSize: parseFloat(getComputedStyle(document.querySelector(".intro")).fontSize),
            bioSize: parseFloat(getComputedStyle(document.querySelector(".bio")).fontSize),
            introLine: getComputedStyle(document.querySelector(".intro")).lineHeight,
            bioLine: getComputedStyle(document.querySelector(".bio")).lineHeight,
            nav: document.querySelector(".site-links").getBoundingClientRect().toJSON(),
            image: { width: document.querySelector(".portrait").naturalWidth, height: document.querySelector(".portrait").naturalHeight, alt: document.querySelector(".portrait").alt, source: document.querySelector(".portrait").currentSrc, filter: getComputedStyle(document.querySelector(".portrait")).filter },
            bioTextLeft: (() => { const bio = document.querySelector(".bio"); const range = document.createRange(); range.setStart(bio.firstChild, 0); range.setEnd(bio.firstChild, 1); return range.getBoundingClientRect().left; })(),
            links: [...document.querySelectorAll(".home .site-links a, .home .site-links button")].map(a => ({ works: a.tagName === "BUTTON" || Boolean(a.getAttribute("href")), rect: a.getBoundingClientRect().toJSON() })),
            contact: document.querySelector(".copy-email button").getBoundingClientRect().toJSON(),
            revealButtons: document.querySelectorAll(".reveal-toggle").length,
            hasHeader: Boolean(document.querySelector("header")),
            reveal: getComputedStyle(document.querySelector(".bio")).backgroundImage,
            citations: [...document.querySelectorAll(".bio a")].map(a => a.href),
            decorationCount: document.querySelectorAll(".edge-streaks, .home-sheet").length,
          }));
          const label = `${type.name()} ${size.width}`;
          assert.equal(home.sectionCount, 1);
          assert.equal(home.hasHeader, false);
          for (const name of ["GitHub", "X", "LinkedIn"]) assert.ok(await page.locator(".social-icons").getByRole("link", { name, exact: true }).isVisible(), `${label}: missing ${name} icon`);
          assert.ok(home.width <= size.width, `${label}: horizontal overflow`);
          assert.ok(home.portrait.width <= size.width, `${label}: portrait clips`);
          assert.equal(home.homeBackground, "rgba(0, 0, 0, 0)", `${label}: gray panel continues behind copy`);
          assert.equal(home.pageBackground, "rgb(255, 255, 255)", `${label}: page is not white`);
          assert.equal(home.copyBackground, "rgba(0, 0, 0, 0)", `${label}: copy has a nested strip`);
          assert.equal(home.nestedSheetCount, 0, `${label}: nested white strip returned`);
          assert.equal(home.decorationCount, 0, `${label}: decoration competes with the sculpture`);
          assert.equal(home.frameInset, 0, `${label}: padding shrinks the artwork`);
          const twoColumns = size.width >= 1080;
          assert.ok(home.heading.top <= (twoColumns ? 104 : size.width <= 600 ? 64 : 84), `${label}: excessive empty space above the name`);
          assert.ok(Math.abs(home.portrait.left - home.frame.left) < 1 && Math.abs(home.frame.right - home.portrait.right) < 1, `${label}: artwork has side padding`);
          assert.ok(home.portrait.width >= (twoColumns ? 359 : Math.min(size.width - 40, 560) * .72 - 1), `${label}: artwork is too small`);
          assert.ok(home.nav.top >= home.heading.bottom - 1 && home.nav.bottom <= home.intro.top + 1, `${label}: links do not sit between the name and the intro`);
          if (twoColumns) assert.ok(home.frame.right <= home.intro.left - 40 && home.frame.top <= home.heading.top + 1, `${label}: artwork does not sit beside the reading column`);
          else assert.ok(home.frame.top > home.bio.bottom, `${label}: artwork does not follow the words`);
          assert.ok(home.heading.width > 20 && home.heading.height > 20, `${label}: no visible Home heading`);
          assert.ok(home.headingSize >= 23, `${label}: Home heading is too small`);
          assert.equal(home.introSize, home.bioSize, `${label}: paragraphs use different type sizes`);
          assert.equal(home.introLine, home.bioLine, `${label}: paragraphs use different line heights`);
          assert.ok(home.bioSize >= 18, `${label}: paragraphs are too small`);
          assert.ok(Math.abs(home.intro.width - home.bio.width) < 1, `${label}: paragraphs have different widths`);
          assert.ok(home.intro.width >= lastCopyWidth - 1, `${label}: copy narrows on a wider viewport`);
          lastCopyWidth = home.intro.width;
          if (size.width === 390) assert.ok(home.intro.width >= 300, `${label}: copy column is too narrow`);
          if (size.width === 430) assert.ok(home.intro.width >= 350, `${label}: copy column is too narrow`);
          assert.ok(home.bio.top - home.intro.bottom >= 17 && home.bio.top - home.intro.bottom <= 19, `${label}: paragraph gap is inconsistent`);
          assert.ok(Math.abs(home.intro.left - home.heading.left) < 1, `${label}: intro alignment`);
          assert.equal(home.image.width, 1080);
          assert.equal(home.image.height, 1512);
          assert.equal(home.image.alt, "Cobalt halftone sculpture with a raised hand");
          assert.notEqual(home.image.filter, "none", `${label}: sculpture color grade is missing`);
          if (type === chromium) assert.match(home.image.source, /\.avif(?:\?|$)/, "modern browser did not use smaller image");
          assert.ok(Math.abs(home.portrait.width / home.portrait.height - 5 / 7) < .01, `${label}: portrait proportions`);
          assert.ok(Math.abs(home.bioTextLeft - home.intro.left) < 1, `${label}: blurb alignment`);
          assert.equal(home.reveal, "none", `${label}: artwork visible by default`);
          assert.equal(home.citations.length, 2, `${label}: missing source links`);
          assert.equal(home.links.length, 7);
          for (const link of home.links) assert.ok(link.works && link.rect.width >= 43 && link.rect.height >= 43, `${label}: small or dead link`);
          if (size.width === 320) assert.ok(home.links.slice(0, 3).every(link => Math.abs(link.rect.top - home.links[0].rect.top) < 1), `${label}: Home navigation wraps and delays the intro`);
          assert.ok(home.contact.width >= 43 && home.contact.height >= 43, `${label}: small Email link`);
          assert.equal(await page.locator('a[href^="mailto:"]').count(), 0, "Email should copy, not open a mail app");
          assert.equal(await page.getByRole("link", { name: "Projects" }).getAttribute("href"), "#projects");
          assert.doesNotMatch(await page.locator(".home .intro").textContent(), /glasses|these days/i, `${label}: Home intro depends on a changing project`);
          assert.deepEqual(await page.locator(".home ul.intro > li a").evaluateAll(links => links.map(a => a.getAttribute("href"))), ["https://www.respeaktherapy.com", "https://stonybrookmaps.com"]);
          assert.equal(home.revealButtons, 0, `${label}: Queens reveal is not hidden`);
          assert.ok(home.frame.right <= size.width && home.frame.left >= 0, `${label}: frame clips horizontally`);
          await page.goto(base + "#projects");
          await page.locator("#projects-title").waitFor();
          assert.ok(parseFloat(await page.locator("#projects-title").evaluate(el => getComputedStyle(el).fontSize)) >= home.headingSize, `${label}: Projects heading is too small`);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
          assert.equal(await page.locator(".edge-streaks").count(), 0, `${label}: Projects decoration returned`);
          assert.equal(await page.locator(".projects article").count(), 7, `${label}: missing public projects`);
          assert.equal(await page.locator(".projects .status").count(), 7, `${label}: project without a status label`);
          assert.equal(await page.locator(".color-cell").count(), 0, `${label}: Queens reveal markup returned`);
          assert.deepEqual(await page.locator(".projects article a").evaluateAll(links => links.map(link => link.getAttribute("href"))), [
            "https://stonybrookmaps.com",
            "https://github.com/nohov/Locatio",
            "https://github.com/nohov/Sightcuit",
            "https://github.com/nohov/smart-door-chain-release",
            "https://github.com/nohov/deep-ml",
            "https://github.com/nohov/noahhova.com",
          ]);
          assert.equal(await page.getByRole("link", { name: "All GitHub repositories" }).getAttribute("href"), "https://github.com/nohov?tab=repositories");
          for (const link of await page.locator(".projects article a").all()) {
            const rect = await link.boundingBox();
            assert.ok((await link.getAttribute("href")) && rect.width >= 43 && rect.height >= 43, `${label}: small or dead project link`);
          }
          for (const link of await page.locator(".projects .site-links a").all()) {
            const rect = await link.boundingBox();
            assert.ok((await link.getAttribute("href")) && rect.width >= 43 && rect.height >= 43, `${label}: small or dead Projects navigation link`);
          }
        }
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base);
        await page.evaluate(() => { document.documentElement.style.zoom = "200%"; });
        const zoom = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          panel: document.querySelector(".portrait-frame").getBoundingClientRect().toJSON(),
          bio: document.querySelector(".bio").getBoundingClientRect().toJSON(),
        }));
        assert.ok(zoom.width <= 1440, `${type.name()}: horizontal overflow at 200% zoom`);
        assert.ok((zoom.panel.top > zoom.bio.bottom || zoom.panel.right <= zoom.bio.left) && zoom.panel.left >= 0 && zoom.panel.right <= 1440, `${type.name()}: artwork and copy overlap at 200% zoom`);
        await page.evaluate(() => { document.documentElement.style.zoom = ""; });
        await page.goto(base + "#projects");
        assert.equal(await page.locator('a[href^="mailto:"]').count(), 0, "Email should copy, not open a mail app");
        await page.getByRole("link", { name: "Home" }).click();
        await page.locator("#home-title").waitFor();
        await page.goBack();
        await page.locator("#projects-title").waitFor();
        await page.goForward();
        await page.locator("#home-title").waitFor();
        await page.goto(base);
        const contact = page.getByRole("button", { name: "Copy email address" });
        for (let tab = 0; tab < 12 && !(await contact.evaluate(el => el === document.activeElement)); tab++) await page.keyboard.press(type === webkit ? "Alt+Tab" : "Tab");
        assert.equal(await contact.evaluate(el => el === document.activeElement), true, `${type.name()}: Email cannot be reached by keyboard`);
        assert.equal(await contact.evaluate(el => getComputedStyle(el).outlineStyle), "solid", `${type.name()}: Email has no keyboard focus state`);
        await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.copied = text; } } }));
        await contact.press("Enter");
        await page.getByRole("status").filter({ hasText: "Copied" }).waitFor();
        assert.equal(await page.evaluate(() => window.copied), "me@noahhova.com");
        await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error("blocked"); }; });
        await contact.press("Enter");
        await page.getByRole("status").filter({ hasText: "me@noahhova.com" }).waitFor();
        await page.setViewportSize({ width: 320, height: 568 });
        assert.ok(await page.locator(".bio").evaluate(el => el.getBoundingClientRect().height > 200), "phone paragraph did not fill multiple lines");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        await page.locator(".bio a").first().evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); });
        assert.match(await page.evaluate(() => getSelection().toString()), /Aristotle/);
        await page.evaluate(() => { location.hash = "#projects"; });
        await page.locator("#projects-title").waitFor();
        await page.evaluate(() => { location.hash = "#top"; });
        await page.locator(".bio").waitFor();
        await page.evaluate(() => getSelection().removeAllRanges());
        assert.deepEqual(errors, []);
      } finally { await browser.close(); }
    }
  } finally { await server.close(); }
});

test("Patent page fits every screen and says it is not a real patent", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  try {
    for (const type of [chromium, firefox, webkit]) {
      const browser = await type.launch();
      try {
        const page = await browser.newPage();
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        for (const size of sizes) {
          const label = `${type.name()} ${size.width}`;
          await page.setViewportSize(size);
          await page.goto(base + "#patent");
          await page.getByRole("heading", { level: 1, name: "Noah Hova" }).waitFor();
          assert.equal(await page.locator("main > section").count(), 1);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: Patent overflows`);
          assert.ok(await page.getByText("Not an actual patent or application.").isVisible(), `${label}: missing notice`);
          const claims = await page.locator(".patent ol > li").count();
          assert.equal(await page.locator(".patent img, .patent picture").count(), 0, `${label}: Patent has a photo`);
          assert.ok((await page.locator(".patent .count").textContent()).startsWith(`${claims} Claims`), `${label}: claim count is wrong`);
          for (const link of await page.locator(".patent .site-links a, .references a").all()) {
            const rect = await link.boundingBox();
            assert.ok((await link.getAttribute("href")) && (size.width >= 800 || (rect.width >= 43 && rect.height >= 43)), `${label}: small or dead Patent link`);
          }
        }
        await page.goto(base);
        await page.locator(".site-links").getByRole("link", { name: "Patent" }).click();
        await page.locator("#patent-title").waitFor();
        await page.goBack();
        await page.locator("#home-title").waitFor();
        assert.deepEqual(errors, []);
      } finally { await browser.close(); }
    }
  } finally { await server.close(); }
});

test("white Shell profile works without JavaScript", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  try {
    for (const type of [chromium, firefox, webkit]) {
      const browser = await type.launch();
      try {
        const page = await browser.newPage({ javaScriptEnabled: false });
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(size);
          await page.goto(base + "ai.html");
          assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
          assert.match(await page.locator("h1").innerText(), /Noah Hova.*Queens, NY/);
          assert.deepEqual(await page.locator("h2").allInnerTexts(), [
            "noah ~ $ whoami", "noah ~ $ ls projects/", "noah ~ $ cat contact.txt",
          ]);
          assert.equal(await page.locator(".document-bar").count(), 0);
          const layout = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            background: getComputedStyle(document.documentElement).backgroundColor,
            font: getComputedStyle(document.querySelector("main")).fontFamily,
            lastLink: document.querySelector("main > :last-child a")?.getAttribute("href"),
          }));
          assert.ok(layout.width <= size.width, type.name() + " profile overflow at " + size.width);
          assert.equal(layout.background, "rgb(255, 255, 255)");
          assert.match(layout.font, /monospace/);
          assert.equal(layout.lastLink, "/llms.txt");
          for (const link of await page.locator("a").all()) {
            const rect = await link.boundingBox();
            assert.ok(await link.getAttribute("href"));
            if (size.width <= 600) assert.ok(rect.width >= 43 && rect.height >= 43, "small mobile profile link");
          }
          assert.equal(await page.locator("a[href='/llms.txt']").count(), 1);
          assert.equal(await page.locator(".project").count(), 4);
        }
        const navPage = await browser.newPage();
        await navPage.goto(base + "ai.html");
        await navPage.getByRole("link", { name: "Projects" }).click();
        await navPage.locator("#projects-title").waitFor();
        await navPage.goBack();
        await navPage.locator("h1").waitFor();
        assert.match(navPage.url(), /ai\.html$/);
        await navPage.close();
        const icon = await page.request.get(base + "favicon.png");
        assert.match(icon.headers()["content-type"], /image\/png/, "favicon is missing");
        const raw = await page.request.get(base + "llms.txt");
        assert.equal(raw.status(), 200);
        const rawText = (await raw.text()).replaceAll("\r\n", "\n");
        assert.match(rawText, /^# Noah Hova\n\n> .*\n/);
        for (const repo of ["deep-ml", "smart-door-chain-release", "noahhova.com", "Sightcuit"]) assert.ok(rawText.includes(`github.com/nohov/${repo}`), `llms.txt omits ${repo}`);
        assert.deepEqual(errors, []);
        await page.close();
      } finally { await browser.close(); }
    }
  } finally { await server.close(); }
});

test("the icon switcher links the personal site and agent profile", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = "http://127.0.0.1:" + server.httpServer.address().port;
  try {
    for (const type of [chromium, firefox, webkit]) {
      const browser = await type.launch();
      try {
        const page = await browser.newPage();
        const links = page.locator(".editions a");
        const active = page.locator(".editions [aria-current=page]");
        await page.goto(base);
        await page.setViewportSize({ width: 320, height: 568 });
        await page.locator("#home-title").waitFor();
        await page.getByRole("link", { name: "Projects", exact: true }).click();
        await page.locator("#projects-title").waitFor();
        assert.equal(page.url(), base + "/#projects");
        await links.first().press("Enter");
        await page.locator("#home-title").waitFor();
        assert.equal(page.url(), base + "/#top");
        assert.equal(await page.evaluate(() => scrollY), 0);
        for (const name of ["Personal site", "Agent profile"]) {
          assert.equal(await links.count(), 3);
          assert.equal((await page.locator(".editions").textContent()).trim(), "");
          assert.equal(await active.getAttribute("aria-label"), name);
          for (const link of await links.all()) {
            const icon = link.locator("svg");
            assert.equal(await icon.count(), 1);
            assert.ok(await icon.evaluate(el => getComputedStyle(el).stroke === getComputedStyle(el).color && el.getBBox().width > 0));
            const box = await link.boundingBox();
            assert.ok(box.height >= 44 && box.width >= 44);
          }
          const target = name === "Personal site" ? "Agent profile" : "Personal site";
          await page.getByRole("link", { name: target, exact: true }).click();
        }
        await page.locator("#home-title").waitFor();
        await page.goBack();
        assert.equal(await active.getAttribute("aria-label"), "Agent profile");
      } finally { await browser.close(); }
    }
  } finally { await server.close(); }
});

test("pill drags anywhere without opening a tab, and stays put", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  try {
    for (const type of [chromium, firefox, webkit]) {
      const browser = await type.launch();
      try {
        const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        const pill = page.locator(".editions");
        const near = async (x, y, message) => {
          const box = await pill.boundingBox();
          assert.ok(Math.abs(box.x - x) < 2 && Math.abs(box.y - y) < 2, `${type.name()}: ${message} (${box.x}, ${box.y})`);
        };
        await page.goto(base);
        await pill.waitFor();
        const home = await pill.boundingBox();
        // Press on the Patent tab, so a drag that starts on a link is covered.
        const grab = async (x, y) => {
          const box = await pill.boundingBox();
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
          await page.mouse.down();
          await page.mouse.move(box.x + box.width / 2 + x, box.y + box.height / 2 + y, { steps: 6 });
          await page.waitForTimeout(50);
        };
        await grab(-200, 300);
        await page.mouse.up();
        await near(home.x - 200, home.y + 300, "pill did not follow the pointer");
        assert.equal(page.url(), base, "drag opened a tab");
        await grab(100, 100);
        await page.keyboard.press("Escape");
        await page.mouse.up();
        await near(home.x - 200, home.y + 300, "Escape did not cancel the drag");
        await pill.locator("a").first().focus();
        await page.keyboard.press("Shift+ArrowRight");
        await near(home.x - 184, home.y + 300, "keyboard did not move the pill");
        await page.goto(base + "ai.html");
        await page.waitForFunction(() => document.querySelector(".editions").style.transform);
        await near(home.x - 184, home.y + 300, "agent page forgot the position");
        await page.setViewportSize({ width: 320, height: 300 });
        await page.waitForTimeout(50);
        const small = await pill.boundingBox();
        assert.ok(small.x >= 0 && small.y >= 0 && small.x + small.width <= 320 && small.y + small.height <= 300, `${type.name()}: pill is off screen`);
        await page.getByRole("link", { name: "Patent", exact: true }).click();
        await page.locator("#patent-title").waitFor();
        assert.equal(await page.locator(".editions [aria-current=page]").getAttribute("aria-label"), "Patent");
        await page.evaluate(() => scrollTo(0, 2000));
        await page.getByRole("link", { name: "Personal site", exact: true }).click();
        await page.locator("#home-title").waitFor();
        await page.waitForFunction(() => scrollY === 0);
        assert.deepEqual(errors, []);
      } finally { await browser.close(); }
    }
  } finally { await server.close(); }
});

test("build links the agent page itself, not a raw copy", async () => {
  const { output } = await build({ logLevel: "silent", build: { write: false } });
  const home = output.find(file => file.fileName === "index.html").source;
  assert.match(home, /<link\s+rel="alternate" href="\/ai\.html"/);
  assert.deepEqual(output.map(file => file.fileName).filter(name => name.endsWith(".html")).sort(), ["ai.html", "index.html"]);
});
