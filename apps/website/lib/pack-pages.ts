/*
 * Every page whose files are in packs, in the order the packs have them (lib/packs.ts).
 * scripts/cloudflare.ts puts the finished list into the Worker, so it doesn't start with
 * all that is known about each icon and product.
 */
import { ALL_ICONS } from "@/lib/all-icons";
import { GRADIENTS } from "@/lib/gradients";
import { PRO_PRODUCTS, piecesOf } from "@/lib/pro";

export const PAGES = [...ALL_ICONS.map(({ name }) => `/icons/${name}`), ...PRO_PRODUCTS.flatMap((product) => piecesOf(product).map(({ slug }) => `/products/${product.slug}/${slug}`)), ...GRADIENTS.map(({ name }) => `/gradients/${name}`)];
