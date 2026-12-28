/*
 * An icon as an SVG file, for people who don't use React, found by its name.
 */
import type { IconVariant } from "@/components/icons/icon";
import { drawingOf } from "@/docs/icon-outlines";
import { shapesOfDrawing, svgOfDrawing } from "@/lib/drawing-svg";
import type { IconName } from "@/lib/icons";

/** At 24px, with the accent of light mode. */
export const iconSvg = (name: IconName, style: IconVariant, accent?: string) => svgOfDrawing(drawingOf(name).drawing, name, style, accent);

/** Only the shapes, for the search. It draws the svg around them itself. */
export const iconShapes = (name: IconName, style: IconVariant) => shapesOfDrawing(drawingOf(name).drawing, name, style);
