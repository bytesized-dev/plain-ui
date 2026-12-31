import { partsOfKind, pictureName, picturesOf, type ProProduct } from "@/lib/pro";
import { SHOWCASE } from "@/lib/showcase";

/** The preview of a whole product: its first page, where each flow starts, and the screens only a link leads to. */
export function stageOf(product: ProProduct) {
  const { start } = SHOWCASE[product.slug];
  const cover = { id: "cover", label: "The app", pictures: picturesOf(product.cover), name: product.cover };
  const flows = product.flows.map((flow) => {
    const name = pictureName(`${product.name}-flow-${flow.id}`);
    return { id: flow.id, label: flow.title, pictures: picturesOf(name), name };
  });
  const screens = partsOfKind(product, "screen").filter((part) => start || part.name !== product.cover).map((part) => ({ id: part.slug, label: part.title, pictures: picturesOf(part.name), name: part.name, unlisted: true }));
  return { title: product.title, product: product.name, start, views: [...(start ? [] : [cover]), ...flows, ...screens] };
}
