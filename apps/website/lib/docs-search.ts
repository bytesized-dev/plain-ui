import { docContent } from "@/lib/docs";
import { docTitle } from "@/lib/docs-markdown";
import type { Block } from "@/lib/docs/types";
import { DOCS_ENTRIES, library, type Entry } from "@/lib/library";

/*
 * What the search of the docs looks in: every page and every heading in it that a link can lead to,
 * with the words under it, and the components. The search asks for it at /api/docs-search when it
 * opens. The search of the whole site puts the pages and headings with everything else.
 */

/** Text as someone reads it on the page. */
const read = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replaceAll("**", "")
    .replaceAll("`", "")
    .replace(/\s+/g, " ")
    .trim();

/** The lines of some blocks. What is under a heading with an address of its own belongs to that heading, unless `all`. */
function lines(blocks: Block[], all = false): string[] {
  return blocks.flatMap((block): string[] => {
    if (typeof block === "string") return [block];
    if ("list" in block) return block.list.map((item) => [item].flat().join(" "));
    if ("code" in block) return [`${block.name ?? ""} ${block.code}`];
    if ("command" in block) return [`shadcn ${block.command}`];
    if ("table" in block) return block.table.rows.map((row) => row.join(" "));
    if ("sub" in block) return all ? [block.sub, ...lines(block.blocks, true)] : [];
    if ("steps" in block) return block.steps.flatMap((step) => [step.title, ...lines(step.blocks, all)]);
    if ("cards" in block) return block.cards.map((card) => `${card.title.replace(/\.$/, "")}. ${card.text ?? ""}`);
    if ("faq" in block) return block.faq.map(({ q, a }) => `${q} ${a}`);
    if ("label" in block) return [block.label];
    if ("tokens" in block) return block.tokens.map(({ name, token, note, value }) => [name, token, value, note].filter(Boolean).join(" "));
    /* What runs on the page has no headings a link can lead to, such as the tabs of the MCP clients. */
    return lines(block.md, true);
  });
}

const subs = (blocks: Block[]): Extract<Block, { sub: string }>[] =>
  blocks.flatMap((block) => (typeof block === "string" ? [] : "sub" in block ? [block, ...subs(block.blocks)] : "steps" in block ? block.steps.flatMap((step) => subs(step.blocks)) : []));

const bodyOf = (blocks: Block[]) => lines(blocks).map(read).filter(Boolean);

/** The pages of the docs and the design system, each with its headings after it. */
export function docsPages(): Entry[] {
  return DOCS_ENTRIES.flatMap((page): Entry[] => {
    const { top = [], sections } = docContent(page.href);
    const heading = (id: string, title: string, blocks: Block[]): Entry => ({
      kind: page.kind,
      /* "3. Add the login" is a step, and nobody searches for its number. */
      title: title.replace(/^\d+\. /, ""),
      text: "",
      from: docTitle(page),
      href: `${page.href}#${id}`,
      pro: false,
      words: "",
      body: bodyOf(blocks),
    });
    return [{ ...page, body: bodyOf(top) }, ...sections.flatMap(({ id, title, blocks }) => [heading(id, title, blocks), ...subs(blocks).map((one) => heading(one.id, one.sub, one.blocks))])];
  });
}

export const docsSearch = (): Entry[] => [...docsPages(), ...library().filter(({ kind, href }) => kind === "component" && href.startsWith("/components/"))];
