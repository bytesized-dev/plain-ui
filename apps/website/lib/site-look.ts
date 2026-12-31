import { LIGHT_MODE } from "./light-mode";
import { LOOK_SCRIPT as KIT_SCRIPT, pinMode, setLook as setKitLook } from "./look";

/*
 * The look of this website: the one of the kit, and all of it dark while LIGHT_MODE is off. Only a preview at /view/ still has
 * a mode of its own then. What someone saved before stays saved. Take what reads or changes the look from here and never from
 * lib/look.ts, which is a file of the kit and knows nothing of that switch.
 */
export * from "./look";

const isPreview = () => location.pathname.startsWith("/view/");
/* The free forms app, its parts and the demos of components have light and dark of their own, as in someone's own project. */
const isApp = () => /^\/(parley|parts|demo)(\/|$)/.test(location.pathname);
const hasOwnMode = () => isApp() || (isPreview() && /[?&]mode=(light|dark)(&|$)/.test(location.search));

/* The kit keeps a pinned mode through every change of the density, of the device and in another tab. */
if (!LIGHT_MODE && typeof window !== "undefined" && !hasOwnMode()) pinMode("dark");

/** For <head>, before the first paint. */
export const LOOK_SCRIPT = LIGHT_MODE
  ? KIT_SCRIPT
  : `${KIT_SCRIPT};(function(){if(/^\\/(parley|parts|demo)(\\/|$)/.test(location.pathname))return;if(location.pathname.indexOf("/view/")===0&&/[?&]mode=(light|dark)(&|$)/.test(location.search))return;var h=document.documentElement;h.classList.add("dark");h.style.colorScheme="dark"})()`;

export function setLook({ mode, ...rest }: Parameters<typeof setKitLook>[0]) {
  if (LIGHT_MODE || isApp()) return setKitLook({ mode, ...rest });
  if (mode && mode !== "system" && isPreview()) pinMode(mode);
  if (rest.density) setKitLook(rest);
}
