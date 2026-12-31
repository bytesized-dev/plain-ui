/*
 * A page of the docs or the design system as data. components/docs/blocks.tsx draws it and
 * lib/docs-markdown.ts prints it, so the page and its markdown cannot drift apart.
 *
 * Text takes `code`, **strong** and [links](/docs).
 */
import type { Lang } from "@/lib/highlight";

/** The small picture in front of a token row. components/docs/previews.tsx draws it. */
export type Preview =
  | { kind: "colour"; token: string; text?: boolean }
  | { kind: "travel"; ms: number }
  | { kind: "curve"; d: string }
  | { kind: "press"; small?: boolean }
  | { kind: "shadow"; cls: string }
  | { kind: "layer"; at: number }
  | { kind: "font"; sample: string; mono: boolean }
  | { kind: "weight"; weight: string }
  | { kind: "space"; px: number }
  | { kind: "density"; token: string }
  | { kind: "radius"; cls: string }
  | { kind: "icon"; px: number }
  | { kind: "focus"; sample: string };

export type TokenData = {
  preview: Preview;
  name: string;
  /** The class or variable. */
  token?: string;
  note?: string;
  value?: string;
  /** A colour has two values, and they are drawn with their squares. */
  modes?: { light: string; dark: string };
  /** The name is set in mono. */
  mono?: boolean;
};

export type Card = { title: string; text?: string; href?: string };

export type Block =
  | string
  | { list: (string | string[])[] }
  | { code: string; name?: string; lang?: Lang }
  /** A shadcn command, with a tab for each package manager. */
  | { command: string }
  /** `mono` names the columns set in mono. */
  | { table: { head: string[]; cols: string[]; rows: string[][]; mono?: number[] } }
  | { sub: string; id: string; blocks: Block[] }
  | { steps: { title: string; blocks: Block[] }[] }
  | { cards: Card[]; look: "start" | "rules" | "boxed" }
  | { faq: { q: string; a: string }[] }
  | { label: string }
  | { tokens: TokenData[] }
  /** Something that runs, drawn by the page. `md` is what stands for it in markdown. */
  | { demo: string; md: Block[] };

export type Section = { id: string; title: string; blocks: Block[] };

export type DocContent = { top?: Block[]; sections: Section[] };
