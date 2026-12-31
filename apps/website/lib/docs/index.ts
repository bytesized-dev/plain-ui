/* What each page under /docs and /design-system says, by its address. */
import { AGENT_PAGES } from "./agents";
import { changelog } from "./changelog";
import { DESIGN_CONTENT } from "./design";
import { GUIDE_PAGES } from "./guides";
import { PART_PAGES } from "./parts";
import type { DocContent } from "./types";

const PAGES: Record<string, DocContent> = { ...GUIDE_PAGES, ...PART_PAGES, ...AGENT_PAGES, ...DESIGN_CONTENT };

export function docContent(href: string): DocContent {
  /* Read from files, so only when it is asked for. */
  const content = href === "/docs/changelog" ? changelog() : PAGES[href];
  if (!content) throw new Error(`lib/docs has nothing for ${href}`);
  return content;
}
