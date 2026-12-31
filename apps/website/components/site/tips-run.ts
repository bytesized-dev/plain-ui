/** As long as a tooltip of the kit waits. Going from one button to the next, there is no wait. */
const WAIT = 250;
const EDGE = 6;

/** Shows the names in `el`, until what it gives back is called. */
export function runTips(el: HTMLElement) {
  let on: HTMLElement | null = null;
  let timer: ReturnType<typeof setTimeout>;
  let left = -Infinity;
  /* It is there for the keyboard, so it stays as long as the focus does. */
  let kept = false;
  /* It was pressed. */
  let quiet = false;

  const close = () => {
    clearTimeout(timer);
    if (!el.matches(":popover-open")) return;
    el.hidePopover();
    left = performance.now();
  };
  const hide = () => {
    close();
    on = null;
    kept = quiet = false;
  };
  const place = (of: HTMLElement) => {
    const box = of.getBoundingClientRect();
    const { offsetWidth: wide, offsetHeight: tall } = el;
    const top = box.top - tall - EDGE;
    el.style.left = `${Math.max(EDGE, Math.min(box.left + (box.width - wide) / 2, document.documentElement.clientWidth - wide - EDGE))}px`;
    el.style.top = `${top < EDGE ? box.bottom + EDGE : top}px`;
    el.style.visibility = box.bottom < 0 || box.top > window.innerHeight ? "hidden" : "";
  };
  const show = (of: HTMLElement) => {
    /* Its menu is open, or it went away while this waited. */
    if (!of.isConnected || of.getAttribute("aria-expanded") === "true" && of.ariaHasPopup) return;
    el.textContent = of.dataset.tip!;
    if (!el.matches(":popover-open")) el.showPopover();
    place(of);
  };
  const find = (at: EventTarget | null) => (at instanceof Element ? at.closest<HTMLElement>("[data-tip]") : null);

  const over = (e: PointerEvent) => {
    const next = find(e.target);
    if (e.pointerType !== "mouse" || next === on) return;
    /* The page moved under a mouse that rests. The name is there for the keyboard. */
    if (kept && !next) return;
    hide();
    if (!next) return;
    on = next;
    timer = setTimeout(() => show(next), performance.now() - left < WAIT ? 0 : WAIT);
  };
  const focus = (e: FocusEvent) => {
    const next = find(e.target);
    const seen = next?.matches(":focus-visible");
    /* A press gives the focus too, and so does a menu to what is pointed at. */
    if (!seen && next === on) return;
    hide();
    if (!next || !seen) return;
    on = next;
    kept = true;
    show(next);
  };
  /* After a press it stays away until the pointer comes back. */
  const press = () => {
    const was = on;
    hide();
    on = was;
    quiet = true;
  };
  const blur = (e: FocusEvent) => find(e.target) === on && press();
  const scroll = () => {
    if (!on || quiet) return;
    /* The browser brings what gets the focus into the window, and its name goes with it. */
    if (kept) return place(on);
    /* Under the mouse it comes back once the page stands still, if the button is still there. */
    const was = on;
    close();
    timer = setTimeout(() => (was.matches(":hover") ? show(was) : hide()), WAIT);
  };
  const key = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter" || e.key === " ") && press();

  document.addEventListener("pointerover", over);
  document.addEventListener("focusin", focus);
  document.addEventListener("focusout", blur);
  document.documentElement.addEventListener("pointerleave", hide);
  document.addEventListener("pointerdown", press, true);
  document.addEventListener("keydown", key, true);
  window.addEventListener("scroll", scroll, { capture: true, passive: true });
  window.addEventListener("resize", scroll);
  /* This file came after someone pointed at one, or went to it with the keyboard. */
  const now = document.querySelector<HTMLElement>("[data-tip]:hover, [data-tip]:focus-visible");
  if (now) {
    on = now;
    kept = now.matches(":focus-visible");
    show(now);
  }
  return () => {
    hide();
    document.removeEventListener("pointerover", over);
    document.removeEventListener("focusin", focus);
    document.removeEventListener("focusout", blur);
    document.documentElement.removeEventListener("pointerleave", hide);
    document.removeEventListener("pointerdown", press, true);
    document.removeEventListener("keydown", key, true);
    window.removeEventListener("scroll", scroll, true);
    window.removeEventListener("resize", scroll);
  };
}
