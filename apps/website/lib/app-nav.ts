/*
 * What the sidebar of the app shell lists. Every entry is a page with an address of its own, so which one is
 * on comes from the address alone. What narrows a list is in the row on its page, not here.
 */
import { LANDING } from "@/lib/accounts";
import { ALL_ICONS } from "@/lib/all-icons";
import { CATEGORIES, byCategory } from "@/lib/catalog";
import { GRADIENTS } from "@/lib/gradients";
import { ICON_CATEGORIES } from "@/lib/icons";
import { blockGroups, screenGroups } from "@/lib/list-groups";
import { navCounts } from "@/lib/nav-counts";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";
import type { ProductLogo } from "@/lib/product-logos";
import { PRO_COMPONENTS } from "@/lib/pro";
import { PRODUCT_CARDS } from "@/lib/showcase";
import { CHANGELOG } from "@/lib/site";

export type NavLink = { href: string; title: string; logo?: ProductLogo; pro?: boolean; /** How many it has, free and Pro. */ count?: number };
export type NavIcon = "docs" | "design" | "pro" | "pricing" | "changelog" | "landing" | "products" | "screens" | "blocks" | "components" | "icons" | "gradients" | "skills";
export type NavSection = { href: string; title: string; icon: NavIcon; count?: number; /** Who has Pro does not see it. */ sells?: boolean; /** Only for who is signed in. */ member?: boolean; items?: NavLink[] };
export type AppNav = { pages: NavSection[]; library: NavSection[] };

/** A page of the docs with a row of its own, so it is not under Docs too. */
const NEWS = "/docs/changelog";

/** Only for the server: it reads every list. */
export function appNav(): AppNav {
  const count = navCounts();
  /* The page a section opens on has the section's own row, so it is not listed again under it. */
  const under = (pages: { href: string; title: string }[]) => pages.slice(1).map(({ href, title }) => ({ href, title }));
  return {
    pages: [
      { href: "/docs", title: "Docs", icon: "docs", items: under(DOC_PAGES).filter(({ href }) => href !== NEWS) },
      { href: "/design-system", title: "Design system", icon: "design", items: under(DESIGN_PAGES) },
      { href: "/pro", title: "Pro", icon: "pro", sells: true },
      { href: "/pricing", title: "Pricing", icon: "pricing", sells: true },
      ...(CHANGELOG ? [{ href: NEWS, title: "Changelog", icon: "changelog" as const }] : []),
      /* The logo leads a visitor there, and who is signed in to the library. */
      { href: LANDING, title: "Landing page", icon: "landing", member: true },
    ],
    library: [
      {
        href: "/products",
        title: "Products",
        icon: "products",
        count: count["/products"],
        items: PRODUCT_CARDS.map(({ href, title, logo }) => ({ href, title: title.replace(/ app$/, ""), logo })),
      },
      { href: "/screens", title: "Screens", icon: "screens", count: count["/screens"], items: screenGroups().map(({ href, label, cards }) => ({ href, title: label, count: cards.length })) },
      { href: "/blocks", title: "Blocks", icon: "blocks", count: count["/blocks"], items: blockGroups().map(({ href, label, cards }) => ({ href, title: label, count: cards.length })) },
      {
        href: "/components",
        title: "Components",
        icon: "components",
        count: count["/components"],
        /* The same groups as the menu on the page. The parts of a product are on the product's own page. "animated" is a type there, after a # too. */
        items: CATEGORIES.map(({ id, label }) => ({ href: `/components#${id}`, title: label, count: byCategory(id).length + (id === "animated" ? PRO_COMPONENTS.length : 0) })),
      },
      {
        href: "/icons",
        title: "Icons",
        icon: "icons",
        count: count["/icons"],
        items: ICON_CATEGORIES.map(({ id, label }) => ({ href: `/icons#icons-${id}`, title: label, count: ALL_ICONS.filter((icon) => icon.category === id).length })),
      },
      {
        href: "/gradients",
        title: "Gradients",
        icon: "gradients",
        count: count["/gradients"],
        items: [...new Set(GRADIENTS.map(({ surface }) => surface))].map((surface) => ({ href: `/gradients?surface=${encodeURIComponent(surface)}`, title: surface, count: GRADIENTS.filter((one) => one.surface === surface).length })),
      },
      { href: "/skills", title: "Skills", icon: "skills", count: count["/skills"] },
    ],
  };
}
