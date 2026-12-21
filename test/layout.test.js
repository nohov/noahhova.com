import test from "node:test";
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { createServer } from "vite";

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
            links: [...document.querySelectorAll(".site-links a")].map(a => ({ href: a.getAttribute("href"), rect: a.getBoundingClientRect().toJSON() })),
            contact: document.querySelector('.site-links a[href^="mailto:"]').getBoundingClientRect().toJSON(),
            revealButtons: document.querySelectorAll(".reveal-toggle").length,
            hasHeader: Boolean(document.querySelector("header")),
            reveal: getComputedStyle(document.querySelector(".bio")).backgroundImage,
            citations: [...document.querySelectorAll(".bio a")].map(a => a.href),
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
          assert.equal(home.headingSize, 26);
          assert.ok(Math.abs(home.portrait.left - home.frame.left) < 1 && Math.abs(home.frame.right - home.portrait.right) < 1, `${label}: artwork has side padding`);
          assert.ok(Math.abs(home.portrait.width - home.intro.width) < 1);
          assert.ok(home.nav.top >= home.bio.bottom && home.frame.top > home.nav.bottom);
          assert.ok(Math.abs(home.frame.left - home.intro.left) < 1);
          assert.equal(home.bioSize, 13);
          assert.ok(home.heading.width > 20 && home.heading.height > 20, `${label}: no visible Home heading`);
          assert.ok(home.headingSize >= 23, `${label}: Home heading is too small`);
          assert.equal(home.introSize, home.bioSize, `${label}: paragraphs use different type sizes`);
          assert.equal(home.introLine, home.bioLine, `${label}: paragraphs use different line heights`);
          assert.match(await page.locator(".intro").evaluate(el => getComputedStyle(el).fontFamily), /monospace/);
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
          assert.equal(home.links.length, 5);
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
          bio: document.querySelector(".bio").getBoundingClientRect().toJSON(),
        }));
        assert.ok(zoom.width <= 1440, `${type.name()}: horizontal overflow at 200% zoom`);
        assert.ok((zoom.panel.top > zoom.bio.bottom || zoom.panel.right <= zoom.bio.left) && zoom.panel.left >= 0 && zoom.panel.right <= 1440, `${type.name()}: artwork and copy overlap at 200% zoom`);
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
        for (let tab = 0; tab < 10 && !(await contact.evaluate(el => el === document.activeElement)); tab++) await page.keyboard.press("Tab");
        assert.equal(await contact.evaluate(el => el === document.activeElement), true, `${type.name()}: Contact cannot be reached by keyboard`);
        assert.equal(await contact.evaluate(el => getComputedStyle(el).outlineStyle), "solid", `${type.name()}: Contact has no keyboard focus state`);
        await page.waitForFunction(() => [...document.querySelectorAll(".copy-block .color-cell")].every(cell => cell.style.getPropertyValue("--sample")));
        const introBefore = await page.locator(".intro").screenshot();
        const introBox = await page.locator(".intro").boundingBox();
        await page.mouse.move(introBox.x + 8, introBox.y + 14);
        await page.mouse.down();
        await page.mouse.move(introBox.x + 130, introBox.y + 14, { steps: 12 });
        await page.mouse.up();
        assert.ok((await page.evaluate(() => getSelection().toString())).length >= 3, "real pointer drag did not select intro text");
        const introColors = await page.locator(".intro .color-cell").evaluateAll(cells => { const range = getSelection().getRangeAt(0); return cells.filter(cell => range.intersectsNode(cell)).map(cell => getComputedStyle(cell, "::selection").color); });
        assert.ok(new Set(introColors).size > 4, "intro letters do not sample the Queens image");
        await assertGlyphOnlySelection(page, introBefore, await page.locator(".intro").screenshot(), "intro pointer selection");
        await page.evaluate(() => getSelection().removeAllRanges());
        assert.deepEqual(await page.locator(".intro").screenshot(), introBefore, "cleared intro selection did not restore its appearance");
        await page.locator(".bio").scrollIntoViewIfNeeded();
        await page.waitForFunction(() => [...document.querySelectorAll(".bio .color-cell")].every(cell => cell.style.getPropertyValue("--sample")));
        const beforeSelection = await page.locator(".bio").screenshot();
        const drag = await page.locator(".bio").boundingBox();
        await page.mouse.move(drag.x + 24, drag.y + 20);
        await page.mouse.down();
        await page.mouse.move(drag.x + 150, drag.y + 20, { steps: 12 });
        await page.mouse.up();
        assert.ok((await page.evaluate(() => getSelection().toString())).length >= 3, "real pointer drag did not select bio text");
        const selectionColors = await page.locator(".bio .color-cell").evaluateAll(cells => { const range = getSelection().getRangeAt(0); return cells.filter(cell => range.intersectsNode(cell)).map(cell => getComputedStyle(cell, "::selection").color); });
        assert.ok(new Set(selectionColors).size > 4, "selected letters do not sample the Queens image");
        await assertGlyphOnlySelection(page, beforeSelection, await page.locator(".bio").screenshot(), "bio pointer selection");
        assert.equal(await page.locator(".bio-reveal").count(), 0, "old full-paragraph panel remains");
        await page.evaluate(() => getSelection().removeAllRanges());
        assert.equal(await page.evaluate(() => getSelection().isCollapsed), true);
        const copyBeforeCross = await page.locator(".copy-block").screenshot();
        await page.evaluate(() => {
          const range = document.createRange();
          range.setStart(document.querySelector(".intro .color-cell").firstChild, 0);
          range.setEnd(document.querySelector(".bio .color-cell:nth-child(55)").firstChild, 1);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
        });
        assert.match(await page.evaluate(() => getSelection().toString()), /I like small[\s\S]*I/);
        const crossColors = await page.evaluate(() => [".intro", ".bio"].map(selector => {
          const range = getSelection().getRangeAt(0);
          return new Set([...document.querySelectorAll(`${selector} .color-cell`)].filter(cell => range.intersectsNode(cell)).map(cell => getComputedStyle(cell, "::selection").color)).size;
        }));
        assert.ok(crossColors.every(count => count > 4), "cross-paragraph selection loses Queens colors on one side");
        await assertGlyphOnlySelection(page, copyBeforeCross, await page.locator(".copy-block").screenshot(), "cross-paragraph selection");
        await page.evaluate(() => getSelection().removeAllRanges());
        assert.deepEqual(await page.locator(".copy-block").screenshot(), copyBeforeCross, "cleared cross-paragraph selection did not restore both paragraphs");
        await page.locator(".intro").focus();
        await page.keyboard.press("Enter");
        assert.match(await page.evaluate(() => getSelection().toString()), /I like small/);
        await page.keyboard.press("Escape");
        assert.equal(await page.evaluate(() => getSelection().isCollapsed), true, "intro keyboard selection did not clear");
        await page.locator(".bio").focus();
        await page.keyboard.press("Enter");
        assert.match(await page.evaluate(() => getSelection().toString()), /I think AI may/);
        await page.keyboard.press("Escape");
        assert.equal(await page.evaluate(() => getSelection().isCollapsed), true, "keyboard selection did not clear");
        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal(await page.locator(".bio .color-cell").first().evaluate(el => getComputedStyle(el).transitionDuration), "0s", "reduced motion still animates letters");
        await page.evaluate(() => getSelection().removeAllRanges());
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.setViewportSize({ width: 320, height: 568 });
        await page.waitForFunction(() => [...document.querySelectorAll(".bio .color-cell")].every(cell => cell.style.getPropertyValue("--sample")));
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

test("README stays readable and consistent without JavaScript", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  try {
    for (const type of [chromium, firefox, webkit]) {
      const browser = await type.launch();
      try {
        const home = await browser.newPage();
        await home.goto(base);
        await home.locator('.intro').waitFor();
        const homeType = await home.evaluate(() => ({ body: getComputedStyle(document.documentElement).fontFamily, heading: getComputedStyle(document.querySelector("h1")).fontFamily, headingSize: getComputedStyle(document.querySelector("h1")).fontSize, introSize: getComputedStyle(document.querySelector(".intro")).fontSize }));
        await home.close();
        const page = await browser.newPage({ javaScriptEnabled: false });
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(size);
          await page.goto(base + "ai.html");
          assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
          assert.equal((await page.locator("h1").textContent()).trim(), "Noah Hova");
          assert.match(await page.locator(".document-bar").textContent(), /AI PROFILE/i);
          assert.equal(await page.locator("h2, h3, header, footer, .eyebrow").count(), 0, "README retains old page chrome");
          const layout = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            main: document.querySelector("main").getBoundingClientRect().toJSON(),
            body: getComputedStyle(document.documentElement).fontFamily,
            heading: getComputedStyle(document.querySelector("h1")).fontFamily,
            headingSize: getComputedStyle(document.querySelector("h1")).fontSize,
            introSize: getComputedStyle(document.querySelector(".intro")).fontSize,
            factsBottom: document.querySelector(".facts").getBoundingClientRect().bottom,
            rawBottom: document.querySelector(".document-bar a").getBoundingClientRect().bottom,
          }));
          assert.ok(layout.width <= size.width, `${type.name()} ${size.width}: README overflows`);
          assert.ok(layout.main.width <= 560, "README is wider than the site");
          assert.equal(layout.body, homeType.body);
          assert.equal(layout.heading, homeType.heading);
          assert.ok(parseFloat(layout.headingSize) >= parseFloat(homeType.headingSize));
          assert.equal(layout.introSize, homeType.introSize);
          assert.ok(layout.rawBottom <= size.height - 16, "agent file link is below the first screen");
          assert.equal(await page.locator(".document-bar a").getAttribute("href"), "/llms.txt");
          for (const link of await page.locator("nav a, .source a, .facts a").all()) {
            const rect = await link.boundingBox();
            assert.ok((await link.getAttribute("href")) && rect.width >= 43 && rect.height >= 43, "small or dead README link");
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
        for (const path of ["/patent", "/patent/", "/patent/index.html"]) {
          await page.goto(base + path);
          assert.equal(page.url(), base + "/");
        }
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
          assert.equal(await links.count(), 2);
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
