import type { GradientControls } from "./controls";
import type { GradientStage } from "./stage";

/*
 * The large gradient and what sets it, once their files are here. A card can only grow into its view when the large one is
 * drawn in the same moment, so a list brings them before anyone presses (item-cards.tsx).
 */
type Parts = { Stage: typeof GradientStage; Controls: typeof GradientControls };
let parts: Parts | undefined;
let coming: Promise<Parts> | undefined;

export const gradientParts = () => parts;
export function bringGradientParts() {
  coming ??= Promise.all([import("./stage"), import("./controls")]).then(([stage, controls]) => (parts = { Stage: stage.GradientStage, Controls: controls.GradientControls }));
  coming.catch(() => (coming = undefined));
  return coming;
}
