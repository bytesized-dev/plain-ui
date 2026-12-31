/** A finger that goes sideways, on what has no use of its own for that. */
export type Swipe = { /** How far it is from where it started. */ dx: number; /** It lifted. How fast it was then, in pixels for each millisecond. */ end?: { speed: number } };

/* The phone's own way back starts at the edge. */
const EDGE = 24;
/* What goes sideways by itself. */
const OWN = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=slider], [role=tablist], [aria-roledescription=carousel], [draggable=true], [data-item-code]";

function taken(target: Element, root: Node) {
  if (target.closest(OWN)) return true;
  for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
    const { touchAction, overflowX } = getComputedStyle(el);
    /* It moves under the finger by its own code, or it scrolls sideways. */
    if (touchAction !== "auto" && touchAction !== "manipulation") return true;
    if ((overflowX === "auto" || overflowX === "scroll") && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
}

/** Tells of each sideways swipe inside `root`. Up and down stays the browser's. It answers how to stop. */
export function watchSwipe(root: HTMLElement | Document, tell: (swipe: Swipe) => void) {
  /* Where it started on the screen, which holds still while what is under the finger moves. */
  let start: { x: number; y: number } | undefined;
  let sideways = false;
  let last = { x: 0, at: 0, speed: 0 };
  const stop = () => {
    if (sideways) tell({ dx: 0, end: { speed: 0 } });
    start = undefined;
    sideways = false;
  };
  const down = (e: Event) => {
    const { touches, target } = e as TouchEvent;
    stop();
    if (touches.length !== 1) return;
    const [touch] = touches;
    if (touch.clientX < EDGE || touch.clientX > window.innerWidth - EDGE || !(target instanceof Element) || taken(target, root)) return;
    start = { x: touch.screenX, y: touch.screenY };
    last = { x: touch.screenX, at: e.timeStamp, speed: 0 };
  };
  const move = (e: Event) => {
    const { touches } = e as TouchEvent;
    if (!start) return;
    if (touches.length !== 1) return stop();
    const dx = touches[0].screenX - start.x;
    const dy = touches[0].screenY - start.y;
    if (!sideways) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      /* The direction is settled once, early. */
      if (Math.abs(dx) < Math.abs(dy) * 1.4 || e.defaultPrevented || !e.cancelable) return void (start = undefined);
      sideways = true;
    }
    e.preventDefault();
    if (e.timeStamp > last.at) last = { x: touches[0].screenX, at: e.timeStamp, speed: (touches[0].screenX - last.x) / (e.timeStamp - last.at) };
    tell({ dx });
  };
  const up = (e: Event) => {
    if (start && sideways) tell({ dx: (e as TouchEvent).changedTouches[0].screenX - start.x, end: { speed: e.timeStamp - last.at > 100 ? 0 : last.speed } });
    start = undefined;
    sideways = false;
  };
  root.addEventListener("touchstart", down, { passive: true });
  root.addEventListener("touchmove", move, { passive: false });
  root.addEventListener("touchend", up, { passive: true });
  root.addEventListener("touchcancel", stop, { passive: true });
  return () => {
    root.removeEventListener("touchstart", down);
    root.removeEventListener("touchmove", move);
    root.removeEventListener("touchend", up);
    root.removeEventListener("touchcancel", stop);
  };
}
