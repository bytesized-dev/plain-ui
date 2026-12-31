import { navCounts } from "@/lib/nav-counts";
import { proGradientPicture } from "@/lib/gradients";
import { picturesOf, type Picture } from "@/lib/pro";
import { SKILLS } from "@/lib/skills";
import { THUMB_SIZE } from "@/lib/thumbs";

import { BlocksArt, ComponentsArt, GradientsArt, IconsArt, ProductsArt, ScreensArt, SkillsArt } from "./library-art";
import type { LibraryPage } from "./main-nav";

/* The menu is dark, so every picture in it is. */
const dark = (name: string): Picture => {
  const found = picturesOf(name).dark;
  if (!found) throw new Error(`${name} has no dark picture for the Library menu.`);
  return found;
};
const light = (name: string): Picture => ({ src: proGradientPicture(name), ...THUMB_SIZE });

/*
 * What Plain has, for the nav. A layout calls it on the server, so the drawings, the numbers and the badge cost a page no JavaScript.
 * The parts and the lights are the grey and blue ones, so the menu keeps to the colours of Plain. Only the products and screens bring their own.
 */
export function libraryPages(): LibraryPage[] {
  const count = navCounts();
  return [
    { href: "/products", label: "Products", count: count["/products"], art: <ProductsArt />, pictures: ["loft-flow-pictures", "trellis-flow-calendar", "coffer-flow-cards", "alcove-flow-look-around"].map(dark) },
    { href: "/screens", label: "Screens", count: count["/screens"], art: <ScreensArt />, pictures: ["cobalt-stocks-screen", "charcoal-timeline-screen", "camera-video-screen", "atelier-product-screen", "asphalt-booking-screen", "clips-editor-screen"].map(dark) },
    { href: "/blocks", label: "Blocks", count: count["/blocks"], art: <BlocksArt />, pictures: ["loft-plans", "loft-chart", "loft-money"].map(dark) },
    { href: "/components", label: "Components", count: count["/components"], art: <ComponentsArt />, pictures: ["price-curve", "split-payment", "trial-days", "credit-tank"].map(dark) },
    { href: "/icons", label: "Icons", count: count["/icons"], art: <IconsArt /> },
    { href: "/gradients", label: "Gradients", count: count["/gradients"], art: <GradientsArt />, pictures: ["cobalt", "mercury", "harbor", "midnight", "loom", "oilslick"].map(light) },
    { href: "/skills", label: "Skills", count: count["/skills"], art: <SkillsArt />, skills: SKILLS.map(({ id, title }) => ({ id, title })) },
  ];
}
