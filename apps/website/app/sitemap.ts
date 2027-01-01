import type { MetadataRoute } from "next";

import { NOTIFY } from "@/lib/accounts";
import { COMPONENTS } from "@/lib/catalog";
import { ALL_ICONS } from "@/lib/all-icons";
import { addressOf } from "@/lib/addresses";
import { GRADIENTS } from "@/lib/gradients";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";
import { PRO_COMPONENTS, PRO_PRODUCTS, PRO_SCREENS, SCREEN_KINDS, piecesOf } from "@/lib/pro";
import { SCREENS } from "@/lib/screens";
import { SITE_URL } from "@/lib/site";
import { SKILLS } from "@/lib/skills";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/products",
    "/pricing",
    "/pro",
    ...(NOTIFY ? ["/notify"] : []),
    "/privacy",
    "/terms",
    "/refunds",
    "/license",
    "/landing-pages",
    "/components",
    "/blocks",
    "/screens",
    "/icons",
    "/gradients",
    ...GRADIENTS.map((g) => `/gradients/${g.name}`),
    "/skills",
    ...SKILLS.map((s) => `/skills/${s.id}`),
    ...DOC_PAGES.map((p) => p.href),
    ...DESIGN_PAGES.map((p) => p.href),
    ...[...COMPONENTS, ...PRO_COMPONENTS].map((c) => `/components/${c.name}`),
    ...PRO_PRODUCTS.flatMap((p) => [`/products/${p.slug}`, ...piecesOf(p).map((piece) => `/products/${p.slug}/${piece.slug}`)]),
    ...[...SCREENS, ...PRO_SCREENS].map((s) => `/screens/${s.name}`),
    ...SCREEN_KINDS.map((g) => `/screens/${g.id}`),
    ...PRO_PRODUCTS.map((p) => `/blocks/${p.slug}`),
    ...ALL_ICONS.map((i) => `/icons/${i.name}`),
  ];
  return paths.map((path) => ({ url: path === "/" ? SITE_URL : addressOf(path) }));
}
