import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { build, createServer } from "vite";

const sizes = [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 }, { width: 430, height: 932 }, { width: 440, height: 956 }, { width: 768, height: 1024 }, { width: 899, height: 900 }, { width: 900, height: 900 }, { width: 1079, height: 900 }, { width: 1080, height: 900 }, { width: 1440, height: 900 }];

async function assertGlyphOnlySelection(page, before, after, label) {
  const { changedGlyphPixels, changedWhitePixels } = await page.evaluate(async images => {
    const pixels = async base64 => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const original = await pixels(images[0]);
    const selected = await pixels(images[1]);
    let changedGlyphPixels = 0;
    let changedWhitePixels = 0;
    for (let pixel = 0; pixel < original.length; pixel += 4) {
      const changed = [0, 1, 2].some(channel => Math.abs(original[pixel + channel] - selected[pixel + channel]) > 8);
      if (!changed) continue;
      if ([0, 1, 2].every(channel => original[pixel + channel] >= 250)) changedWhitePixels++;
      else changedGlyphPixels++;
    }
    return { changedGlyphPixels, changedWhitePixels };
  }, [before.toString("base64"), after.toString("base64")]);
  assert.ok(changedGlyphPixels > 8, `${label}: selected glyphs do not reveal color`);
  assert.ok(changedWhitePixels <= 3, `${label}: selection paints ${changedWhitePixels} white background pixels`);
}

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
          await page.waitForFunction(() => [...document.querySelectorAll(".copy-block .color-cell")].every(cell => cell.style.getPropertyValue("--sample")));
          const minSelectionContrast = await page.evaluate(() => Math.min(...[...document.querySelectorAll(".copy-block .color-cell")].map(cell => {
            const rgb = getComputedStyle(cell, "::selection").color.match(/\d+/g).map(Number);
            const luminance = rgb.reduce((sum, value, index) => sum + (value / 255 <= .04045 ? value / 255 / 12.92 : ((value / 255 + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][index], 0);
            return 1.05 / (luminance + .05);
          })));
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
            grid: document.querySelector(".contributions").getBoundingClientRect().toJSON(),
            heading: document.querySelector("#home-title").getBoundingClientRect().toJSON(),
            headingSize: parseFloat(getComputedStyle(document.querySelector("#home-title")).fontSize),
            introSize: parseFloat(getComputedStyle(document.querySelector(".intro")).fontSize),
            introLine: getComputedStyle(document.querySelector(".intro")).lineHeight,
            nav: document.querySelector(".site-links").getBoundingClientRect().toJSON(),
            image: { width: document.querySelector(".portrait").naturalWidth, height: document.querySelector(".portrait").naturalHeight, alt: document.querySelector(".portrait").alt, source: document.querySelector(".portrait").currentSrc, filter: getComputedStyle(document.querySelector(".portrait")).filter },
            links: [...document.querySelectorAll(".site-links a")].map(a => ({ href: a.getAttribute("href"), rect: a.getBoundingClientRect().toJSON() })),
            contact: document.querySelector('.site-links a[href^="mailto:"]').getBoundingClientRect().toJSON(),
            revealButtons: document.querySelectorAll(".reveal-toggle").length,
            hasHeader: Boolean(document.querySelector("header")),
            decorationCount: document.querySelectorAll(".edge-streaks, .home-sheet").length,
          }));
          const label = `${type.name()} ${size.width}`;
          assert.equal(home.sectionCount, 1);
          assert.ok(minSelectionContrast >= 4.5, `${label}: selected text contrast ${minSelectionContrast.toFixed(2)}:1`);
          assert.equal(await page.locator(".intro .color-cell").first().evaluate(cell => getComputedStyle(cell, "::selection").backgroundColor), "rgb(255, 255, 255)", `${label}: selected space is not white`);
          assert.equal(home.hasHeader, false);
          assert.ok(home.width <= size.width, `${label}: horizontal overflow`);
          assert.ok(home.portrait.width <= size.width, `${label}: portrait clips`);
          assert.equal(home.homeBackground, "rgba(0, 0, 0, 0)", `${label}: gray panel continues behind copy`);
          assert.equal(home.pageBackground, "rgb(255, 255, 255)", `${label}: page is not white`);
          assert.equal(home.copyBackground, "rgba(0, 0, 0, 0)", `${label}: copy has a nested strip`);
          assert.equal(home.nestedSheetCount, 0, `${label}: nested white strip returned`);
          assert.equal(home.decorationCount, 0, `${label}: decoration competes with the sculpture`);
          assert.equal(home.frameInset, 0, `${label}: padding shrinks the artwork`);
          assert.equal(home.heading.top, size.width <= 600 ? 60 : 72);
          assert.ok(home.headingSize >= 18 && home.headingSize <= 22);
          assert.ok(home.grid.top > home.heading.bottom && home.grid.bottom < home.intro.top, label);
          assert.ok(home.grid.height >= 43 && Math.abs(home.grid.width - home.intro.width) < 1);
          const activity = page.getByRole("link", { name: /^GitHub activity/ });
          assert.equal(await activity.getAttribute("href"), "https://github.com/nohov");
          assert.ok(await activity.locator("rect").count() >= 365);
          assert.equal(await activity.locator("circle").count(), 0);
          assert.ok(Math.abs(home.portrait.left - home.frame.left) < 1 && Math.abs(home.frame.right - home.portrait.right) < 1, `${label}: artwork has side padding`);
          assert.ok(Math.abs(home.portrait.width - Math.min(home.intro.width * .87, 275)) < 1);
          assert.ok(home.nav.top >= home.intro.bottom && home.frame.top >= home.nav.bottom - 0.5);
          assert.ok(Math.abs(home.frame.left + home.frame.width / 2 - size.width / 2) < 1);
          assert.ok(home.heading.width > 20 && home.heading.height > 20, `${label}: no visible Home heading`);
          assert.match(await page.locator(".intro").evaluate(el => getComputedStyle(el).fontFamily), /monospace/);
          assert.ok(home.intro.width >= lastCopyWidth - 1, `${label}: copy narrows on a wider viewport`);
          lastCopyWidth = home.intro.width;
          if (size.width === 390) assert.ok(home.intro.width >= 300, `${label}: copy column is too narrow`);
          if (size.width === 430) assert.ok(home.intro.width >= 350, `${label}: copy column is too narrow`);
          assert.ok(Math.abs(home.intro.left - home.heading.left) < 1, `${label}: intro alignment`);
          assert.equal(home.image.width, 1080);
          assert.equal(home.image.height, 1512);
          assert.equal(home.image.alt, "Cobalt halftone sculpture with a raised hand");
          assert.notEqual(home.image.filter, "none", `${label}: sculpture color grade is missing`);
          if (type === chromium) assert.match(home.image.source, /\.avif(?:\?|$)/, "modern browser did not use smaller image");
          assert.ok(Math.abs(home.portrait.width / home.portrait.height - (size.width <= 600 ? 1080 / 870 : 5 / 7)) < .01, `${label}: portrait proportions`);
          if (size.width <= 600) assert.equal(await page.locator(".portrait").evaluate(img => getComputedStyle(img).objectFit), "cover", `${label}: mobile white bands remain`);
          assert.deepEqual(await page.locator(".intro > li").allTextContents(), [
            "Founded Respeak",
            "Traded equities in high school instead of paying attention (400k)",
            "Studying math at Stony Brook",
            "Based in NYC",
          ], label);
          assert.equal(await page.locator(".home p").count(), 0, `${label}: Home has text beyond the list`);
          assert.ok(home.introSize >= 12 && home.introSize <= 14);
          assert.equal(home.links.length, 7);
          assert.deepEqual(await page.locator(".home .social:has(svg)").evaluateAll(links => links.map(link => [link.getAttribute("aria-label"), link.getAttribute("href")])), [
            ["GitHub", "https://github.com/nohov"], ["X", "https://x.com/NoahHova"],
            ["LinkedIn", "https://www.linkedin.com/in/noahhova/"], ["Contact", "mailto:me@noahhova.com"],
          ], `${label}: social icons`);
          assert.ok(home.contact.top + 1 >= home.links.find(link => link.href === "/ai.html").rect.bottom, `${label}: icons are not under the text links`);
          for (const link of home.links) assert.ok(link.href && link.rect.width >= 43 && link.rect.height >= 43, `${label}: small or dead link`);
          assert.ok(home.links.some(link => link.href === "https://noahhova.bearblog.dev/"));
          assert.ok(home.contact.width >= 43 && home.contact.height >= 43, `${label}: small Contact link`);
          assert.equal(await page.getByRole("link", { name: "Contact" }).getAttribute("href"), "mailto:me@noahhova.com");
          assert.equal(await page.getByRole("link", { name: "Projects" }).getAttribute("href"), "#projects");
          assert.doesNotMatch(await page.locator(".home .intro").textContent(), /glasses|these days/i, `${label}: Home intro depends on a changing project`);
          assert.equal(home.revealButtons, 0, `${label}: Queens reveal is not hidden`);
          assert.ok(home.frame.right <= size.width && home.frame.left >= 0, `${label}: frame clips horizontally`);
          await page.goto(base + "#projects");
          await page.locator("#projects-title").waitFor();
          assert.ok(parseFloat(await page.locator("#projects-title").evaluate(el => getComputedStyle(el).fontSize)) >= home.headingSize, `${label}: Projects heading is too small`);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
          assert.equal(await page.locator(".edge-streaks").count(), 0, `${label}: Projects decoration returned`);
          assert.equal(await page.locator(".projects article").count(), 4, `${label}: missing public projects`);
          assert.deepEqual(await page.locator(".projects article a").evaluateAll(links => links.map(link => link.getAttribute("href"))), [
            "https://github.com/nohov/deep-ml",
            "https://github.com/nohov/smart-door-chain-release",
            "https://github.com/nohov/noahhova.com",
            "https://github.com/nohov/Sightcuit",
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
        await page.locator(".portrait-frame").waitFor();
        await page.evaluate(() => { document.documentElement.style.zoom = "200%"; });
        const zoom = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          panel: document.querySelector(".portrait-frame").getBoundingClientRect().toJSON(),
          intro: document.querySelector(".intro").getBoundingClientRect().toJSON(),
        }));
        assert.ok(zoom.width <= 1440, `${type.name()}: horizontal overflow at 200% zoom`);
        assert.ok((zoom.panel.top > zoom.intro.bottom || zoom.panel.right <= zoom.intro.left) && zoom.panel.left >= 0 && zoom.panel.right <= 1440, `${type.name()}: artwork and copy overlap at 200% zoom`);
        await page.evaluate(() => { document.documentElement.style.zoom = ""; });
        await page.goto(base + "#projects");
        assert.equal(await page.getByRole("link", { name: "Contact" }).getAttribute("href"), "mailto:me@noahhova.com");
        await page.getByRole("link", { name: "Home" }).click();
        await page.locator("#home-title").waitFor();
        await page.goBack();
        await page.locator("#projects-title").waitFor();
        await page.goForward();
        await page.locator("#home-title").waitFor();
        const contact = page.getByRole("link", { name: "Contact" });
        for (let tab = 0; tab < 14 && !(await contact.evaluate(el => el === document.activeElement)); tab++) await page.keyboard.press("Tab");
        assert.equal(await contact.evaluate(el => el === document.activeElement), true, `${type.name()}: Contact cannot be reached by keyboard`);
        assert.equal(await contact.evaluate(el => getComputedStyle(el).outlineStyle), "solid", `${type.name()}: Contact has no keyboard focus state`);
        await page.waitForFunction(() => [...document.querySelectorAll(".copy-block .color-cell")].every(cell => cell.style.getPropertyValue("--sample")));
        const introBefore = await page.locator(".intro").screenshot();
        const introBox = await page.locator(".intro").boundingBox();
        await page.mouse.move(introBox.x + 24, introBox.y + 9);
        await page.mouse.down();
        await page.mouse.move(introBox.x + 130, introBox.y + 9, { steps: 12 });
        await page.mouse.up();
        assert.ok((await page.evaluate(() => getSelection().toString())).length >= 3, "real pointer drag did not select intro text");
        const introColors = await page.locator(".intro .color-cell").evaluateAll(cells => { const range = getSelection().getRangeAt(0); return cells.filter(cell => range.intersectsNode(cell)).map(cell => getComputedStyle(cell, "::selection").color); });
        assert.ok(new Set(introColors).size > 4, "intro letters do not sample the Queens image");
        await assertGlyphOnlySelection(page, introBefore, await page.locator(".intro").screenshot(), "intro pointer selection");
        await page.evaluate(() => getSelection().removeAllRanges());
        assert.deepEqual(await page.locator(".intro").screenshot(), introBefore, "cleared intro selection did not restore its appearance");
        await page.locator(".intro").focus();
        await page.keyboard.press("Enter");
        assert.match(await page.evaluate(() => getSelection().toString()), /Founded Respeak/);
        await page.keyboard.press("Escape");
        assert.equal(await page.evaluate(() => getSelection().isCollapsed), true, "intro keyboard selection did not clear");
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.evaluate(() => getSelection().removeAllRanges());
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.setViewportSize({ width: 320, height: 568 });
        await page.waitForFunction(() => [...document.querySelectorAll(".intro .color-cell")].every(cell => cell.style.getPropertyValue("--sample")));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        await page.locator(".intro a").first().evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); });
        assert.match(await page.evaluate(() => getSelection().toString()), /Respeak/);
        await page.evaluate(() => { location.hash = "#projects"; });
        await page.locator("#projects-title").waitFor();
        await page.evaluate(() => { location.hash = "#top"; });
        await page.locator(".intro").waitFor();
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
          assert.match((await page.locator(".patent header").innerText()).replace(/\s+/g, " "), /\(45\) Date of Patent: July 25, 2007/);
          assert.equal(await page.locator(".sheet-header").count(), 4);
          assert.ok((await page.locator(".sheet-header").allInnerTexts()).every(text => text.includes("July 25, 2007")), `${label}: drawing sheet date differs`);
          if (size.width < 800) {
            const fit = await page.evaluate(() => {
              const sheet = document.querySelector(".sheet").getBoundingClientRect();
              const header = document.querySelector(".patent header");
              const front = document.querySelector(".front");
              return { sheetLeft: sheet.left, sheetRight: sheet.right, fontSize: parseFloat(getComputedStyle(front).fontSize), headerColumns: getComputedStyle(header).gridTemplateColumns.split(" ").length, frontColumns: getComputedStyle(front).gridTemplateColumns.split(" ").length, clipped: [header, front, ...front.querySelectorAll(".field")].some(element => element.scrollWidth > element.clientWidth + 1) };
            });
            assert.ok(fit.sheetLeft >= 7 && fit.sheetRight <= size.width - 7, `${label}: sheet does not fit phone`);
            assert.ok(fit.fontSize >= 11.5, `${label}: patent text too small`);
            assert.equal(fit.headerColumns, 2, `${label}: patent heading lost its two-column print layout`);
            assert.equal(fit.frontColumns, 2, `${label}: patent abstract lost its two-column print layout`);
            assert.equal(fit.clipped, false, `${label}: patent text is clipped`);
          }
          assert.ok(await page.getByText("Not an actual patent or application.").isVisible(), `${label}: missing notice`);
          assert.match(await page.locator(".specification").innerText(), /I think AI may eventually/, `${label}: philosophy text is missing`);
          const claims = await page.locator(".patent ol > li").count();
          assert.equal(await page.locator(".patent img, .patent picture").count(), 0, `${label}: Patent has a photo`);
          assert.ok((await page.locator(".patent .count").textContent()).startsWith(`${claims} Claims`), `${label}: claim count is wrong`);
          for (const link of await page.locator(".patent .site-links a, .references a").all()) {
            const rect = await link.boundingBox();
            assert.ok((await link.getAttribute("href")) && (size.width >= 800 || (rect.width >= 43 && rect.height >= 43)), `${label}: small or dead Patent link`);
          }
        }
        await page.goto(base);
        await page.locator(".editions").getByRole("link", { name: "Patent" }).click();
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
  // Without 404.html, Cloudflare Pages answers every unknown address with Home.
  for (const file of ["404.html", "favicon.ico", "icon-192.png", "apple-touch-icon.png"]) assert.ok(existsSync(`public/${file}`), `${file} is missing`);
  const { output } = await build({ logLevel: "silent", build: { write: false } });
  const home = output.find(file => file.fileName === "index.html").source;
  // Styles need hashed names, or returning visitors mix an old cached file with new markup.
  for (const page of output.filter(file => file.fileName.endsWith(".html"))) {
    const styles = [...page.source.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match => match[1]);
    assert.ok(styles.length && styles.every(href => /^\/assets\/.+-[\w-]{8}\.css$/.test(href)), `${page.fileName}: ${styles}`);
  }
  assert.doesNotMatch(home, /stonybrookmaps/i);
  assert.match(home, /Studying math at Stony Brook<\/li>/);
  assert.match(home, /<link\s+rel="alternate" href="\/ai\.html"/);
  assert.deepEqual(output.map(file => file.fileName).filter(name => name.endsWith(".html")).sort(), ["ai.html", "index.html"]);
});

test("forced dark mode does not box the sculpture", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  const shoot = async (path, args) => {
    const browser = await chromium.launch({ args });
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: "dark" });
      await page.goto(base + path);
      if (!path) await page.locator(".portrait").evaluate(img => img.decode());
      return await page.screenshot({ fullPage: true });
    } finally { await browser.close(); }
  };
  try {
    for (const path of ["", "ai.html"]) {
      const [normal, forced] = await Promise.all([shoot(path, []), shoot(path, ["--blink-settings=forceDarkModeEnabled=true"])]);
      assert.ok(normal.equals(forced), `${path || "Home"} changes under forced dark mode`);
    }
  } finally { await server.close(); }
});
