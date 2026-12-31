import { itemData, type ItemKind } from "@/lib/item-data";

import { ItemView, type ViewItem } from "./item-view";

/** The page of one thing of the library. It is the view that a list opens over itself, with everything in it from the start. */
export async function ItemPage({ kind, item }: { kind: ItemKind; item: ViewItem }) {
  return <ItemView kind={kind} item={item} data={await itemData(kind, item.name)} />;
}
