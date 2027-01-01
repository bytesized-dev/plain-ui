import { PRO_PRODUCTS, flowSlug, picturesOf } from "@/lib/pro";
import { liveOf } from "@/lib/pro-live";
import { PRODUCT_CARDS } from "@/lib/showcase";

/*
 * The website that comes with each product: the pages that sell it. In Plain Pro it is the flow "landing" of the
 * product, so a new one is here after pnpm pro:sync and pnpm pro:pictures. Only for the server: it reads every list.
 */
export const LANDING_PAGES = PRODUCT_CARDS.flatMap(({ slug, title, pro, logo }) => {
  const product = PRO_PRODUCTS.find((one) => one.slug === slug)!;
  const flow = product.flows.find(({ id }) => id === "landing");
  if (!flow) return [];
  const picture = `${product.name}-flow-${flow.id}`;
  return {
    slug,
    /** What the product is called in a list, such as "Booking". */
    name: title.replace(/ app$/, ""),
    title,
    line: flow.text,
    /** It opens like the other parts of a product. */
    href: `/products/${slug}/${flowSlug(flow)}`,
    pro,
    logo,
    pictures: picturesOf(picture),
    live: liveOf({ kind: "flow", slug: flowSlug(flow), title: flow.title, description: flow.text, words: flow.words, picture, flow }),
  };
});

export const landingPageOf = (slug: string) => LANDING_PAGES.find((one) => one.slug === slug);
