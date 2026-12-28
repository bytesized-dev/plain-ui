/*
 * What a ready-made product is: a complete app with a look of its own. It lists its flows in the
 * order someone meets them, and then its parts by type. The preview app, the checks and the website
 * read this.
 */
export type ProductPart = {
  /** The registry item. */
  name: string;
  title: string;
  description: string;
  /** What people type when they look for it, beside the words above. */
  words: string;
};

export type ProductGroup = {
  id: string;
  title: string;
  /** What the whole group is for, in one line. */
  text: string;
  kind: "component" | "block" | "screen";
  parts: ProductPart[];
};

/** Something someone does from start to end. It installs as the parts it is made of. */
export type ProductFlow = {
  id: string;
  title: string;
  text: string;
  words: string;
  /** The registry items, the one that shows it best first. */
  parts: string[];
  /** Where it starts in the app. */
  href: string;
};

export type Product = {
  name: string;
  title: string;
  description: string;
  /** The registry item that brings everything, with the pages. */
  app: string;
  /** Where it runs in the preview app. */
  href: string;
  /** The screen that stands for it in the list of products. The chat screen when left out. */
  cover?: string;
  flows: ProductFlow[];
  groups: ProductGroup[];
};

export const productParts = (product: Product) => product.groups.flatMap((group) => group.parts);
