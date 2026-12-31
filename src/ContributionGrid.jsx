import { useEffect, useState } from "react";
import { Button } from "@ui-sdk/react/button";
import { dayMs, refreshMs, validCalendar } from "./calendar.js";
import snapshot from "./calendar-snapshot.json";

const colors = ["#edf0f5", "#a9bcff", "#6887ee", "#3955cd", "#192e93"];
const dates = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", dateStyle: "medium" });

export function ContributionGrid() {
  const [calendar, setCalendar] = useState(snapshot);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/contributions", { signal: controller.signal });
        if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) return;
        const data = await response.json();
        if (validCalendar(data)) setCalendar(data);
      } catch {
        // Keep the most recent complete calendar while offline.
      }
    }
    refresh();
    const timer = setInterval(refresh, refreshMs);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);

  const start = Date.parse(calendar.start);
  const total = calendar.counts.reduce((sum, count) => sum + count, 0);
  const end = dates.format(start + (calendar.counts.length - 1) * dayMs);
  return (
    <Button className="contributions" render={<a href="https://github.com/nohov" target="_blank" rel="noreferrer" />}
      aria-label={`GitHub activity, ${total.toLocaleString("en-US")} contributions through ${end}`}>
      <svg viewBox="0 0 530 70" aria-hidden="true">
        {calendar.counts.map((count, i) => {
          const date = start + i * dayMs;
          return <rect key={date} x={Math.floor(i / 7) * 10 + 1} y={(i % 7) * 10 + 1}
            width="8" height="8" rx="1.1" fill={colors[calendar.levels[i]]}>
            <title>{`${dates.format(date)} · ${count} contribution${count === 1 ? "" : "s"}`}</title>
          </rect>;
        })}
      </svg>
    </Button>
  );
}
