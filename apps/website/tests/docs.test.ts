/* The docs and design system pages are data (lib/docs), drawn as pages and printed as markdown. */
import { existsSync, readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { docContent } from "@/lib/docs";
import { docMarkdown, docTitle, findDoc, llmsFullText } from "@/lib/docs-markdown";
import type { Block } from "@/lib/docs/types";
import { COLOUR_GROUPS } from "@/lib/design-tokens";
import { llmsText } from "@/lib/agent";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";
import { SITE_URL } from "@/lib/site";

const ALL = [...DOC_PAGES, ...DESIGN_PAGES];

/* Every block of a page, those inside a subheading or a step too. */
const blocks = (list: Block[]): Block[] =>
  list.flatMap((block) => {
    if (typeof block === "string") return [block];
    if ("sub" in block) return [block, ...blocks(block.blocks)];
    if ("steps" in block) return [block, ...block.steps.flatMap((step) => blocks(step.blocks))];
    return [block];
  });
const of = (href: string) => {
  const { top = [], sections } = docContent(href);
  return blocks([...top, ...sections.flatMap((s) => s.blocks)]);
};
/* What a link can point at on a page. */
const anchors = (href: string) => [...docContent(href).sections.map((s) => s.id), ...of(href).flatMap((b) => (typeof b !== "string" && "sub" in b ? [b.id] : []))];

describe.each(ALL)("$href", (page) => {
  const markdown = docMarkdown(page.href)!;

  test("is drawn from its content and nothing else", () => {
    const source = readFileSync(`app/(app)/(docs)${page.href}/page.tsx`, "utf8");
    /* The changelog has a page of its own, from the same entries. */
    expect(source).toContain(page.href === "/docs/changelog" ? "entries={changelogEntries()}" : `<DocPage href="${page.href}"`);
  });

  test("draws everything that runs in it", () => {
    const source = readFileSync(`app/(app)/(docs)${page.href}/page.tsx`, "utf8");
    for (const block of of(page.href)) if (typeof block !== "string" && "demo" in block) expect(source, `the demo ${block.demo}`).toMatch(new RegExp(`\\b${block.demo}\\b`));
  });

  test("has every section and subheading in its markdown", () => {
    expect(markdown.startsWith(`# ${docTitle(page)}\n`)).toBe(true);
    for (const { title } of docContent(page.href).sections) expect(markdown).toContain(`## ${title}\n`);
    for (const block of of(page.href)) {
      if (typeof block === "string") continue;
      if ("sub" in block) expect(markdown).toContain(`# ${block.sub}\n`);
      if ("code" in block) expect(markdown).toContain(block.code.trimEnd());
      if ("command" in block) expect(markdown).toContain(`shadcn@latest ${block.command}`);
    }
  });

  test("has anchors that are not used twice", () => {
    const ids = anchors(page.href);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("links only to pages and sections that exist", () => {
    for (const [, target] of markdown.replace(/```[\s\S]*?```/g, "").matchAll(/\]\(([^)\s]+)\)/g)) {
      const [address, anchor] = target.replace(SITE_URL, "").split("#");
      const to = ALL.find((p) => `${p.href}.md` === address || (!address && p === page));
      if (to && anchor) expect(anchors(to.href), target).toContain(anchor);
      if (address.startsWith("/docs") || address.startsWith("/design-system")) expect(to, target).toBeDefined();
      if (/^\/(license|terms|privacy|refunds|pricing|account)$/.test(address)) continue;
      const screen = address.match(/^\/try\/(.+)$/)?.[1];
      if (screen) expect(existsSync(`components/screens/${screen}.tsx`), target).toBe(true);
    }
  });

  test("has no en or em dashes", () => {
    expect(markdown).not.toMatch(/[–—]/);
  });
});

test("the design pages have their token tables in the markdown", () => {
  const colour = docMarkdown("/design-system/colour")!;
  for (const { token, light, dark } of COLOUR_GROUPS.flatMap((g) => g.tokens)) {
    expect(colour).toContain(`\`${light}\` | \`${dark}\``);
    expect(colour).toContain(token.slice(2));
  }
});

test("a colour is named by the class that draws it", () => {
  const colour = docMarkdown("/design-system/colour")!;
  for (const cls of ["bg-ok", "bg-danger", "bg-danger-fill", "border-line", "border-edge", "text-brand-ink", "text-ok-ink", "focus-ring"]) expect(colour).toContain(`\`${cls}\``);
  for (const cls of ["text-ok", "text-danger", "text-danger-fill", "bg-line", "bg-edge", "bg-focus"]) expect(colour).not.toContain(`\`${cls}\``);
});

test("llms.txt and llms-full.txt have every page", () => {
  for (const page of ALL) {
    expect(llmsText()).toContain(`${SITE_URL}${page.href}.md`);
    expect(llmsFullText()).toContain(`Page: ${SITE_URL}${page.href}\n`);
  }
});

test("a page is found the ways someone writes it", () => {
  for (const asked of ["installation", "docs/installation", "/docs/installation.md", `${SITE_URL}/docs/installation#updating`]) expect(findDoc(asked)?.href).toBe("/docs/installation");
  expect(findDoc("colour")?.href).toBe("/design-system/colour");
  expect(findDoc("docs")?.href).toBe("/docs");
  expect(findDoc("nope")).toBeUndefined();
});

test("keys and accounts are told only where accounts are on", () => {
  /* The tests run without NEXT_PUBLIC_ACCOUNTS, as the live site does. */
  expect(docMarkdown("/docs/pro")).not.toContain("PLAIN_LICENSE_KEY");
  expect(docMarkdown("/docs/pro")).not.toContain("@plain-pro");
});
