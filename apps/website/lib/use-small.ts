import { useSyncExternalStore } from "react";

/* As wide as a phone, below `sm`. */
const SMALL = "(max-width: 639px)";
const watch = (tell: () => void) => {
  const query = matchMedia(SMALL);
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

/** Whether the window is as narrow as a phone. The page is a file, so it is false until the code runs. */
export const useSmall = () => useSyncExternalStore(watch, () => matchMedia(SMALL).matches, () => false);
