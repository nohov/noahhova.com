export const refreshMs = 15 * 60 * 1000;
export const dayMs = 86400000;

export function validCalendar(data) {
  return typeof data?.start === "string" && new Date(data.start).getUTCDay() === 0 &&
    typeof data.levels === "string" && /^[0-4]{365,371}$/.test(data.levels) &&
    Array.isArray(data.counts) && data.counts.length === data.levels.length &&
    data.counts.every((n, i) => Number.isSafeInteger(n) && n >= 0 && (n === 0) === (data.levels[i] === "0"));
}
