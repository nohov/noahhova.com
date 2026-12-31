import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
import { parseCalendar, onRequestGet } from "../functions/api/contributions.js";
import { dayMs, refreshMs, validCalendar } from "../src/calendar.js";
import snapshot from "../src/calendar-snapshot.json" with { type: "json" };

const fixture = snapshot.counts.map((count, i) => {
  const date = new Date(Date.parse(snapshot.start) + i * dayMs).toISOString().slice(0, 10);
  return `<td data-date="${date}" data-level="${snapshot.levels[i]}" id="day-${i}"></td>
    <tool-tip for="day-${i}">${count || "No"} contribution${count === 1 ? "" : "s"} on ${date}.</tool-tip>`;
}).reverse().join("");

test("sort GitHub cells by date and reject partial or malformed calendars", () => {
  assert.ok(validCalendar(snapshot));
  assert.deepEqual(parseCalendar(fixture), snapshot);
  assert.throws(() => parseCalendar(fixture.replace('for="day-42"', "")));
  assert.throws(() => parseCalendar("<html>Unavailable</html>"));
});

test("reuse the edge cache, refresh after 15 minutes and survive an upstream outage", async t => {
  let stored;
  globalThis.caches = { default: {
    match: async () => stored && Response.json(stored),
    put: async (_, response) => { stored = await response.json(); },
  } };
  t.after(() => { delete globalThis.caches; });
  const upstream = t.mock.method(globalThis, "fetch", async () => new Response(fixture));
  const request = new Request("https://noahhova.com/api/contributions");
  const pending = [];
  const get = async () => {
    const result = await onRequestGet({ request, waitUntil: promise => pending.push(promise) });
    await Promise.all(pending);
    return result;
  };
  assert.equal((await get()).headers.get("X-Calendar-Source"), "github");
  assert.equal((await get()).headers.get("X-Calendar-Source"), "cache");
  assert.equal(upstream.mock.callCount(), 1);
  stored.updated -= refreshMs;
  assert.equal((await get()).headers.get("X-Calendar-Source"), "github");
  assert.equal(upstream.mock.callCount(), 2);
  stored.updated -= refreshMs;
  upstream.mock.mockImplementation(async () => new Response("", { status: 503 }));
  t.mock.method(console, "warn", () => {});
  const stale = await get();
  assert.equal(stale.headers.get("X-Calendar-Source"), "stale");
  assert.deepEqual((await stale.json()).counts, snapshot.counts);
});

test("an open Home replaces the snapshot, refreshes and keeps good data on failure", async () => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await server.listen();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.clock.install();
    let calls = 0;
    await page.route("**/api/contributions", route => {
      calls++;
      const calendar = structuredClone(snapshot);
      calendar.counts[0] = 100 + calls;
      calendar.levels = "4" + calendar.levels.slice(1);
      return route.fulfill({ json: calls === 3 ? null : calendar });
    });
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);
    const grid = page.getByRole("link", { name: /^GitHub activity/ });
    await grid.locator("title").filter({ hasText: "101 contributions" }).waitFor({ state: "attached" });
    assert.equal(await grid.locator("rect").first().getAttribute("fill"), "#192e93");
    await page.clock.fastForward(refreshMs);
    await grid.locator("title").filter({ hasText: "102 contributions" }).waitFor({ state: "attached" });
    const failed = page.waitForResponse("**/api/contributions");
    await page.clock.fastForward(refreshMs);
    await (await failed).finished();
    assert.match(await grid.locator("title").first().textContent(), /102 contributions/);
    assert.equal(calls, 3);
  } finally {
    await browser.close();
    await server.close();
  }
});
