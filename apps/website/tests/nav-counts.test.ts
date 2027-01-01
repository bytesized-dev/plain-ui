/* The numbers in the Library menu are the ones on the pages it opens. */
import { expect, test } from "vitest";

import { ALL_ICONS } from "@/lib/all-icons";
import { COMPONENTS } from "@/lib/catalog";
import { FREE_GRADIENTS, PRO_GRADIENTS } from "@/lib/gradients";
import { blockGroups, screenGroups } from "@/lib/list-groups";
import { navCounts } from "@/lib/nav-counts";
import { PRO_COMPONENTS, PRO_PRODUCTS, partsOfKind } from "@/lib/pro";
import { SHOWCASE } from "@/lib/showcase";
import { SKILLS } from "@/lib/skills";

test("the library counts what its pages list", () => {
  const cards = (groups: { cards: unknown[] }[]) => groups.reduce((sum, group) => sum + group.cards.length, 0);
  expect(navCounts()).toEqual({
    "/products": Object.keys(SHOWCASE).length,
    /* Every product comes with one. */
    "/landing-pages": PRO_PRODUCTS.length,
    "/screens": cards(screenGroups()),
    "/blocks": cards(blockGroups()),
    "/components": COMPONENTS.length + PRO_COMPONENTS.length + PRO_PRODUCTS.flatMap((product) => partsOfKind(product, "component")).length,
    "/icons": ALL_ICONS.length,
    "/gradients": FREE_GRADIENTS.length + PRO_GRADIENTS.length,
    "/skills": SKILLS.length,
  });
});
