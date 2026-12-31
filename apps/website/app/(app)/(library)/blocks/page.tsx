import type { Metadata } from "next";

import { BlockRows } from "@/components/site/block-rows";
import { ListPage, menuOf } from "@/components/site/list-page";
import { blockGroups } from "@/lib/list-groups";
import { FREE_APP_COUNT, PRO_COUNT, PRO_PRODUCTS } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Blocks",
  description: "The parts of every Plain UI product: chat, billing, settings, charts, tables, forms and more, each in the look of its app.",
};

export default function BlocksPage() {
  const groups = blockGroups();
  return <ListPage kind="block" title="Blocks" text={`${PRO_COUNT.blocks + FREE_APP_COUNT.blocks} blocks from ${PRO_PRODUCTS.length} products. ${FREE_APP_COUNT.blocks} are free, the rest come with Pro.`} groups={groups} rows={<BlockRows groups={menuOf(groups)} />} />;
}
