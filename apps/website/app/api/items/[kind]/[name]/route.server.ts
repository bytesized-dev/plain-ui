import { isItemKind, itemData, partsData } from "@/lib/item-data";

/* What the view of a component, a screen, an icon or a part of a product shows around its preview, for the lists that open it in place. */
export async function GET(_request: Request, { params }: RouteContext<"/api/items/[kind]/[name]">) {
  const { kind, name } = await params;
  const data = kind === "product" ? partsData(name) : isItemKind(kind) ? await itemData(kind, name) : undefined;
  return data ? Response.json(data) : Response.json({ error: `Nothing named "${name}".` }, { status: 404 });
}
