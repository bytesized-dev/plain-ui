import { docContent } from "@/lib/docs";
import { docTitle } from "@/lib/docs-markdown";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";

import { Blocks, type Demos } from "./blocks";
import { CopyPage } from "./copy-page";
import { DocShell } from "./page";

/* Docs first, then the design system, so Next on the last guide leads into it. */
const ORDER = [...DOC_PAGES, ...DESIGN_PAGES];

/**
 * A page under /docs or /design-system. Title, intro and the previous and next links come from the
 * two lists in lib/pages.ts, and what it says from lib/docs. `demos` draws what runs in it.
 */
export function DocPage({ href, demos = {} }: { href: string; demos?: Demos }) {
  const at = ORDER.findIndex((p) => p.href === href);
  const page = ORDER[at];
  const { top, sections } = docContent(href);
  return (
    <DocShell
      group={href.startsWith("/design-system") ? "Design system" : "Docs"}
      title={docTitle(page)}
      text={page.text}
      action={<CopyPage href={href} />}
      top={top && <Blocks blocks={top} demos={demos} />}
      sections={sections.map(({ id, title, blocks }) => ({ id, title, body: <Blocks blocks={blocks} demos={demos} /> }))}
      prev={ORDER[at - 1]}
      next={ORDER[at + 1] ?? { href: "/components", title: "Components" }}
    />
  );
}

export function docMeta(href: string) {
  const page = ORDER.find((p) => p.href === href)!;
  const title = href === "/design-system" ? "Design system" : href === "/docs" ? "Docs" : href.startsWith("/design-system") ? `${page.title}, design system` : page.title;
  /* This replaces what the root layout says, so the canonical address is said again. */
  return { title, description: page.text, alternates: { canonical: "./", types: { "text/markdown": `${href}.md` } } };
}
