/** Starts a light once its place is less than a window away, so a page that nobody scrolls doesn't pay for it. The answer ends it. */
export function whenNear(place: Element, start: () => (() => void) | void) {
  let end: (() => void) | void;
  const watch = new IntersectionObserver(
    (all) => {
      if (!all.some((one) => one.isIntersecting)) return;
      watch.disconnect();
      end = start();
    },
    { rootMargin: "100% 0px" },
  );
  watch.observe(place);
  return () => {
    watch.disconnect();
    end?.();
  };
}
