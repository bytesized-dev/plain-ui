/*
 * Which files of the website are copies of the free kit at the root of this repository. `pnpm kit:sync` brings them,
 * git ignores them (.gitignore), and the design rules (eslint.design.mjs) leave them out, because they are checked there.
 */
/** The lists and helpers of the kit. The rest of lib/ is the website's. */
export const LIB = ["block-hooks.ts", "block-utils.ts", "catalog.ts", "code-tokens.ts", "design-tokens.ts", "drawing-svg.ts", "event-time.ts", "examples.ts", ...["answers", "automation", "check", "contacts", "help", "home", "kit", "landing", "mail", "map", "model", "review", "share", "team", "translate", "words"].map((name) => `form-${name}.ts`), "free-products.ts", "fresh-start.tsx", "icon-nav.ts", "icon-search.ts", "icon-svg.ts", "icons.ts", "install.ts", "late.ts", "later.tsx", "less-motion.ts", "look.ts", "money-tools.ts", "motion-parts.tsx", "product-parley.ts", "product-tools.ts", "product.ts", "read-number.ts", "registry.ts", "sample-store.ts", "screens.ts", "use-ahead.ts", "use-drag.ts", "use-saved.ts", "use-saved-list.ts", "utils.ts", "whole-screen.ts"];

/** The folders where every file is the kit's, so one that the kit dropped goes here too. */
export const FOLDERS = [".changes", "components/ui", "components/blocks", "components/screens", "components/icons", "components/parley", "preview/app/parley", "app/(forms)/parley", "components/docs/demos", "components/docs/examples", "components/docs/screen-demos", "components/docs/product-demos", "components/docs/samples", "lib/details", "registry/plain", "public/r", "public/people", "public/photos", "public/samples/parley"];
export const FILES = ["registry.json", "scripts/registry-build.ts", "components/docs/example.tsx", "components/docs/icon-drawings.ts", "components/docs/icon-outlines.ts", ...LIB.map((file) => `lib/${file}`)];

/** Where a file or folder of the website is in the kit. */
/*
 * The pages of the free forms app run in the website under other names, page.local.tsx and layout.local.tsx. Only the
 * normal build takes those (next.config.ts), so `pnpm dev` and the tests have the app and the live site does not.
 */
const APP = "app/(forms)/parley";
export const local = (file) => (file.startsWith(`${APP}/`) ? file.replace(/(^|\/)(page|layout)\.tsx$/, "$1$2.local.tsx") : file);

export const inKit = (file) => (file === APP || file.startsWith(`${APP}/`) ? file.replace(APP, "preview/app/parley").replace(/\.local\.tsx$/, ".tsx") : file).replace(/^components\/docs\//, "docs/").replace(/^public\/(people|photos|samples)(?=\/|$)/, "preview/public/$1");

/** What a file of this repository is called in the website, or nothing when the website doesn't use it. */
export function inSite(file) {
  if (file.startsWith("apps/website/")) return file.slice("apps/website/".length);
  const name = file.replace(/^docs\//, "components/docs/").replace(/^preview\/public\/(people|photos|samples)\//, "public/$1/");
  if (name.startsWith("preview/app/parley/")) return local(name.replace("preview/app/parley", APP));
  return FILES.includes(name) || FOLDERS.some((folder) => name.startsWith(`${folder}/`)) ? name : undefined;
}
