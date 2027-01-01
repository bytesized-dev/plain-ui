import { ALL_ICONS } from "@/lib/all-icons";
import { COUNT } from "@/lib/catalog";
import { GRADIENT_COUNT } from "@/lib/gradients";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { FREE_APP_COUNT, PRO_COUNT, PRO_PRODUCTS, PRO_SCREENS } from "@/lib/pro";
import { SCREEN_COUNT } from "@/lib/screens";
import { SKILLS } from "@/lib/skills";

/** How many of each kind there are, by the address of its page: what that page lists. */
export type NavCounts = Record<"/products" | "/landing-pages" | "/screens" | "/blocks" | "/components" | "/icons" | "/gradients" | "/skills", number>;

/* Only for the server: it reads every list. */
export const navCounts = (): NavCounts => ({
  "/products": PRO_PRODUCTS.length,
  "/landing-pages": LANDING_PAGES.length,
  /* The screens of a product are on its own page, so they don't count here. */
  "/screens": SCREEN_COUNT + PRO_SCREENS.length,
  "/blocks": PRO_COUNT.blocks + FREE_APP_COUNT.blocks,
  "/components": COUNT + PRO_COUNT.components + FREE_APP_COUNT.components,
  "/icons": ALL_ICONS.length,
  "/gradients": GRADIENT_COUNT,
  "/skills": SKILLS.length,
});
