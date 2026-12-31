import type { ViewItem } from "@/components/site/item/item-view";
import type { ItemKind } from "@/lib/item-data";
import type { LibraryCard } from "@/lib/latest";

/** Something of a list that opens in place (components/site/item/item-cards.tsx). */
export type ListItem = ViewItem & {
  /** For a list with things of more than one kind. */
  kind?: ItemKind;
  /** Its card has only the small picture of the search, which has another shape than the part itself. */
  small?: boolean;
};

const KINDS: Record<string, ItemKind | undefined> = { screens: "screen", components: "component", gradients: "gradient", skills: "skill" };

/** What a card opens in place, by its address. A whole product, an icon and a page of the docs have a page of their own, and answer nothing. */
export function itemOf({ kind, title, href, pro, mode, pictures }: Pick<LibraryCard, "kind" | "title" | "href" | "pro" | "mode" | "pictures">): ListItem | undefined {
  const [, list, name, piece] = /^\/(\w+)\/([^/]+)(?:\/([^/]+))?$/.exec(href) ?? [];
  if (list === "products" && piece && (kind === "flow" || kind === "screen" || kind === "block" || kind === "component"))
    /* The product is in the name of a part. */
    return { kind: "part", name: `${name}/${piece}`, title, pro, mode, of: kind, size: kind === "block" ? pictures?.light : undefined, small: kind === "component" };
  const own = KINDS[list];
  if (!own || piece || kind === "set") return;
  return { kind: own, name, title, pro, mode, own: own === "component" || own === "skill", small: own === "component" };
}
