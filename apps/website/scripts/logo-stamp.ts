/*
 * Says which logo the saved pictures and films of the site show. They can't follow the logo by
 * themselves, so content/logo-pictures.json keeps the one they were taken with.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

import { MARK } from "@/components/blocks/plain-mark";

export const STAMP = "content/logo-pictures.json";
export const KINDS = ["pictures", "films"] as const;

export const markOfToday = () => createHash("sha256").update(JSON.stringify(MARK)).digest("hex").slice(0, 12);

export const readStamp = (): Partial<Record<(typeof KINDS)[number], string>> => JSON.parse(readFileSync(STAMP, "utf8"));

export const writeStamp = (kind: (typeof KINDS)[number]) => writeFileSync(STAMP, `${JSON.stringify({ ...readStamp(), [kind]: markOfToday() }, null, 2)}\n`);
