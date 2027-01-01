import { OG_SIZE, ogScreens, shotWidth } from "@/lib/og";
import { shotOf } from "@/lib/og-shot";
import { PRODUCT_CARDS } from "@/lib/showcase";

export const alt = "Plain UI: give your AI agent a finished app, with screens of three of the apps";
export const size = OG_SIZE;
export const contentType = "image/png";

/* Three apps that look least alike. */
const SHOWN = ["booking-app", "inspiration-gallery", "business-account-app"];
/* Past the bottom edge, which cuts them off. */
const TALL = 360;

/* What every page without a picture of its own shows. Its words are the ones at the top of the home page. */
export default async function Image() {
  const shots = await Promise.all(SHOWN.map((slug) => shotOf(PRODUCT_CARDS.find((card) => card.slug === slug)?.pictures.dark?.src, shotWidth(SHOWN.length), TALL)));
  return ogScreens({
    kind: "For React",
    title: "Give your AI agent a finished app.",
    text: "Apps, screens, blocks, components and icons in React, ready for your AI agent.",
    shots: shots.filter((shot) => shot !== undefined),
  });
}
