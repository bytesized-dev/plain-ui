import { keepParts } from "./ready-parts";

/*
 * A card can only grow into its view when the large gradient is drawn in the same moment, so the list brings its files
 * before anyone presses (OwnParts in item-cards.tsx).
 */
let coming: Promise<unknown> | undefined;

export function bringGradientParts() {
  coming ??= Promise.all([import("./stage"), import("./controls")]).then(([stage, controls]) => keepParts({ Stage: stage.GradientStage, Controls: controls.GradientControls }));
  coming.catch(() => (coming = undefined));
  return coming;
}
