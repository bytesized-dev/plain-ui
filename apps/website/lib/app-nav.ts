/*
 * What the sidebar of the app shell lists. Every entry is a page with an address of its own, so which one is
 * on comes from the address alone. What narrows a list is in the row on its page, not here.
 */
import { LANDING } from "@/lib/accounts";
import { ALL_ICONS } from "@/lib/all-icons";
import { CATEGORIES, byCategory } from "@/lib/catalog";
import { COMPONENT_GROUPS } from "@/lib/component-groups";
import { GRADIENTS, GRADIENT_KINDS } from "@/lib/gradients";
import { ICON_CATEGORIES } from "@/lib/icons";
import { blockGroups, screenGroups } from "@/lib/list-groups";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { navCounts } from "@/lib/nav-counts";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";
import type { ProductLogo } from "@/lib/product-logos";
import { PRO_COMPONENTS, PRO_PRODUCTS, partsOfKind } from "@/lib/pro";
import { PRODUCT_CARDS } from "@/lib/showcase";
import { CHANGELOG } from "@/lib/site";

export type NavLink = { href: string; title: string; logo?: ProductLogo; pro?: boolean; /** How many it has, free and Pro. */ count?: number; /** Other parts of the address after # that are in it. */ has?: string[] };
export type NavIcon = "docs" | "design" | "pro" | "pricing" | "changelog" | "landing" | "products" | "websites" | "screens" | "blocks" | "components" | "icons" | "gradients" | "skills";
export type NavSection = { href: string; title: string; icon: NavIcon; count?: number; /** Who has Pro does not see it. */ sells?: boolean; /** Only for who is signed in. */ member?: boolean; items?: NavLink[] };
export type AppNav = { pages: NavSection[]; library: NavSection[] };

/** A page of the docs with a row of its own, so it is not under Docs too. */
const NEWS = "/docs/changelog";

/** Only for the server: it reads every list. */
export function appNav(): AppNav {
  const count = navCounts();
  const basic = CATEGORIES.filter(({ id }) => id !== "animated");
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
      {
        href: "/landing-pages",
        title: "Landing pages",
        icon: "websites",
        count: count["/landing-pages"],
        items: LANDING_PAGES.map(({ href, name, logo }) => ({ href, title: name, logo })),
      },
      { href: "/screens", title: "Screens", icon: "screens", count: count["/screens"], items: screenGroups().map(({ href, label, cards }) => ({ href, title: label, count: cards.length })) },
      { href: "/blocks", title: "Blocks", icon: "blocks", count: count["/blocks"], items: blockGroups().map(({ href, label, logo, cards }) => ({ href, title: label, logo, count: cards.length })) },
      {
        href: "/components",
        title: "Components",
        icon: "components",
        count: count["/components"],
        /* The same groups as on the page. A category or a product that is picked there is in one of them. */
        items: [
          { ...COMPONENT_GROUPS[0], count: basic.reduce((sum, { id }) => sum + byCategory(id).length, 0), has: basic.map(({ id }) => id) },
          { ...COMPONENT_GROUPS[1], count: byCategory("animated").length + PRO_COMPONENTS.length },
          { ...COMPONENT_GROUPS[2], count: PRO_PRODUCTS.reduce((sum, product) => sum + partsOfKind(product, "component").length, 0), has: PRO_PRODUCTS.map(({ slug }) => slug) },
        ].map(({ id, label, ...rest }) => ({ href: `/components#${id}`, title: label, ...rest })),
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
        items: GRADIENT_KINDS.map((kind) => ({ href: `/gradients?kind=${kind}`, title: kind, count: GRADIENTS.filter((one) => one.kind === kind).length })),
      },
      { href: "/skills", title: "Skills", icon: "skills", count: count["/skills"] },
    ],
  };
}
