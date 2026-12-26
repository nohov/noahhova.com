import { bindDrag, createLocalStorage, dragThreshold } from "@ui-sdk/core";

const saved = createLocalStorage("pill-position");
const steps = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] };

// Drag the pill anywhere in the window. x and y are offsets from its place at the top center.
export function bindPill(nav) {
  let x = 0, y = 0, stop;
  const place = (nextX, nextY) => {
    const maxX = Math.max(0, (document.documentElement.clientWidth - nav.offsetWidth) / 2);
    const maxY = Math.max(0, innerHeight - nav.offsetHeight);
    x = Math.min(maxX, Math.max(-maxX, nextX));
    y = Math.min(maxY, Math.max(0, nextY));
    nav.style.transform = `translate(${x}px, ${y}px)`;
  };
  const save = () => saved.set(`${x},${y}`);

  const start = (saved.get() ?? "").split(",").map(Number);
  if (start.length === 2 && start.every(Number.isFinite)) place(...start);

  const events = new AbortController();
  const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: events.signal });
  listen(nav, "pointerdown", event => {
    if (event.button !== 0) return;
    const from = { x, y, left: event.clientX, top: event.clientY };
    stop?.();
    stop = bindDrag(nav, event, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onMove: pointer => {
        nav.dataset.dragging = "";
        place(from.x + pointer.x - from.left, from.y + pointer.y - from.top);
      },
      onEnd: (_event, canceled) => {
        delete nav.dataset.dragging;
        if (canceled) place(from.x, from.y);
        else save();
      },
    });
  });
  // Links have a native drag that would replace this one.
  listen(nav, "dragstart", event => event.preventDefault());
  listen(nav, "keydown", event => {
    const step = event.shiftKey && steps[event.key];
    if (!step) return;
    event.preventDefault();
    place(x + step[0], y + step[1]);
    save();
  });
  listen(window, "resize", () => place(x, y));
  return () => { stop?.(); events.abort(); };
}
