import { dayMs, refreshMs, validCalendar } from "../../src/calendar.js";

// GitHub pairs each public calendar cell with a tooltip containing its count.
export function parseCalendar(html) {
  const counts = new Map();
  for (const [, id, n] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    counts.set(id, n === "No" ? 0 : Number(n.replaceAll(",", "")));
  }
  const days = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="([\d-]+)"/)?.[1];
    const id = cell.match(/\bid="([^"]+)"/)?.[1];
    const level = cell.match(/data-level="([0-4])"/)?.[1];
    days.push({ date, level, count: counts.get(id) });
  }
  days.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  const calendar = {
    start: days[0]?.date,
    levels: days.map(d => d.level).join(""),
    counts: days.map(d => d.count),
  };
  if (!validCalendar(calendar) || days.some((d, i) => Date.parse(d.date) !== Date.parse(calendar.start) + i * dayMs)) {
    throw new Error("Incomplete GitHub contribution calendar");
  }
  return calendar;
}

export async function onRequestGet({ request, waitUntil }) {
  const key = new URL("/api/contributions", request.url).href;
  const cached = await caches.default.match(key);
  const previous = cached && await cached.json();
  const respond = (data, source) => Response.json(data, {
    headers: { "Cache-Control": "no-store", "X-Calendar-Source": source },
  });
  if (previous && Date.now() - previous.updated < refreshMs) return respond(previous, "cache");

  try {
    const upstream = await fetch("https://github.com/users/nohov/contributions", {
      headers: { "User-Agent": "noahhova.com", Accept: "text/html", "Accept-Language": "en" },
      signal: AbortSignal.timeout(8000),
    });
    if (!upstream.ok) throw new Error("GitHub returned " + upstream.status);
    const calendar = { ...parseCalendar(await upstream.text()), updated: Date.now() };
    // Retain a week of outage protection independently of the 15-minute refresh.
    waitUntil(caches.default.put(key, Response.json(calendar, {
      headers: { "Cache-Control": "public, max-age=604800" },
    })));
    return respond(calendar, "github");
  } catch (error) {
    console.warn("Calendar refresh failed", error.message);
    return respond(previous ?? null, previous ? "stale" : "unavailable");
  }
}
