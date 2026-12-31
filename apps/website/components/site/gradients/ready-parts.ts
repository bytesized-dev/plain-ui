import type { GradientControls } from "./controls";
import type { GradientStage } from "./stage";

/** The large gradient and what sets it, once a list has brought their files (ready.ts). The view of everything else has this too, so it stays this small. */
type Parts = { Stage: typeof GradientStage; Controls: typeof GradientControls };
let parts: Parts | undefined;

export const gradientParts = () => parts;
export const keepParts = (brought: Parts) => (parts = brought);
