"use client";

import * as React from "react";

import { opens, still } from "@/docs/product-demos/parts";
import { ParleyButton } from "@/components/parley/ui/button";

/* What the demos of Parley share. */
export { Kept as Keeps, nothing, Row, soon } from "@/docs/product-demos/parts";

export type Demos = Record<string, () => React.ReactNode>;

export const Opens = opens((props) => <ParleyButton type="button" kind="outline" {...props} />);
export const Still = still("flex flex-col");
