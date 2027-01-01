import { NextResponse, type NextRequest } from "next/server";

import { ALL_ICONS } from "@/lib/all-icons";
import { COMPONENTS } from "@/lib/catalog";
import { GRADIENTS } from "@/lib/gradients";
import { PRO_COMPONENTS, PRO_PRODUCTS, PRO_SCREENS, PRO_SETS, piecesOf } from "@/lib/pro";
import { SCREENS, SCREEN_CATEGORIES } from "@/lib/screens";
import { SKILLS } from "@/lib/skills";

/*
 * With cacheComponents the page shell streams with a 200 before the page can
 * call notFound(), so an unknown name would be a soft 404. Checking the name
 * here, before rendering, makes it a real 404.
 */
const NAMES: Record<string, Set<string>> = {
  components: new Set([...COMPONENTS, ...PRO_COMPONENTS].map((c) => c.name)),
  blocks: new Set(PRO_PRODUCTS.map((p) => p.slug)),
  screens: new Set([...[...SCREENS, ...PRO_SCREENS].map((s) => s.name), ...[...SCREEN_CATEGORIES, ...PRO_SETS].map((g) => g.id)]),
  icons: new Set(ALL_ICONS.map((i) => i.name)),
  gradients: new Set(GRADIENTS.map((g) => g.name)),
  skills: new Set(SKILLS.map((s) => s.id)),
  products: new Set(PRO_PRODUCTS.flatMap((p) => [p.slug, ...piecesOf(p).map((piece) => `${p.slug}/${piece.slug}`)])),
  try: new Set([...SCREENS.map((s) => s.name), ...PRO_PRODUCTS.map((p) => p.slug)]),
  view: new Set(SCREENS.map((s) => s.name)),
};

export function proxy(request: NextRequest) {
  const [, section, ...rest] = request.nextUrl.pathname.split("/");
  /* The picture of a product's shared link is under its address, and is the product's. */
  const name = rest.join("/").replace(/^([a-z0-9-]+)\/opengraph-image-[a-z0-9]{6}$/, "$1");
  /* The blocks and the skills have no markdown pages. */
  if ((name.endsWith(".md") && section !== "blocks" && section !== "skills" && section !== "gradients") || NAMES[section]?.has(name)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
}

/* Page loads only: prefetches and client navigations keep the shared shell. */
export const config = {
  matcher: [
    {
      source: "/(components|blocks|screens|icons|gradients|skills|try|view)/:name",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
    {
      source: "/products/:path+",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
  ],
};
