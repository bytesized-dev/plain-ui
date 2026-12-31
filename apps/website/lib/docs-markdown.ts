/*
 * The pages of the docs and the design system as markdown, from the same data the pages are drawn
 * from (lib/docs). The .md address of each page, /llms-full.txt and the MCP server print it.
 */
import { docContent } from "@/lib/docs";
import type { Block, TokenData } from "@/lib/docs/types";
import { RUNNERS } from "@/lib/install";
import { DESIGN_PAGES, DOC_PAGES, type DocLink } from "@/lib/pages";
import { addressOf, DOCS_ORIGIN } from "@/lib/addresses";
import { SITE_URL } from "@/lib/site";

const ALL = [...DOC_PAGES, ...DESIGN_PAGES];

const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", "<br>");
const table = (head: string[], rows: string[][]) => [head, head.map(() => "---"), ...rows].map((row) => `| ${row.map(cell).join(" | ")} |`).join("\n");

/* A link to another page of the docs leads to its markdown, and every link is a whole address. */
function links(text: string) {
  return text.replace(/(\[[^\]]*\]\()((?:\/|#)[^)\s]*)\)/g, (_, start: string, href: string) => {
    if (href.startsWith("#")) return `${start}${href})`;
    const [path, anchor] = href.split("#");
    const page = ALL.some((p) => p.href === path) ? `${path}.md` : path;
    return `${start}${addressOf(`${page}${anchor ? `#${anchor}` : ""}`)})`;
  });
}

const code = (text: string) => (text ? `\`${text}\`` : "");

function tokens(rows: TokenData[]) {
  const two = rows.some((r) => r.modes);
  return table(
    ["Name", "Class or variable", ...(two ? ["Light", "Dark"] : ["Value"]), "Used for"],
    rows.map((r) => [r.name, code(r.token ?? ""), ...(r.modes ? [code(r.modes.light), code(r.modes.dark)] : [r.value ?? ""]), r.note ?? ""]),
  );
}

function print(block: Block, level: number): string[] {
  if (typeof block === "string") return [links(block)];
  if ("list" in block) return [block.list.map((item) => `- ${links([item].flat().join(" "))}`).join("\n")];
  if ("code" in block) return [...(block.name && block.name !== "terminal" ? [`\`${block.name}\`:`] : []), `\`\`\`${block.lang ?? "tsx"}\n${block.code.trimEnd()}\n\`\`\``];
  if ("command" in block) return [`\`\`\`bash\n${RUNNERS.npm} shadcn@latest ${block.command}\n\`\`\``, `With another package manager, use ${[RUNNERS.pnpm, RUNNERS.yarn, RUNNERS.bun].map(code).join(", ")} in place of ${code(RUNNERS.npm)}.`];
  if ("table" in block) return [table(block.table.head, block.table.rows.map((row) => row.map((value, at) => (block.table.mono?.includes(at) ? value.split("\n").map(code).join("\n") : links(value)))))];
  if ("sub" in block) return [`${"#".repeat(level)} ${block.sub}`, ...block.blocks.flatMap((one) => print(one, level + 1))];
  if ("steps" in block) return block.steps.flatMap((step, n) => [`${"#".repeat(level)} ${n + 1}. ${step.title}`, ...step.blocks.flatMap((one) => print(one, level + 1))]);
  if ("cards" in block) return [block.cards.map((c) => `- ${c.href ? links(`[${c.title}](${c.href})`) : `**${c.title}**`}${c.text ? `${c.href ? ":" : ""} ${c.text}` : ""}`).join("\n")];
  if ("faq" in block) return block.faq.flatMap(({ q, a }) => [`${"#".repeat(level)} ${q}`, links(a)]);
  if ("label" in block) return [`${"#".repeat(level)} ${block.label}`];
  if ("tokens" in block) return [tokens(block.tokens)];
  return block.md.flatMap((one) => print(one, level));
}

export const docTitle = (page: DocLink) => (page.href === "/design-system" ? "Design system" : page.title);

export function docMarkdown(href: string) {
  const page = ALL.find((p) => p.href === href);
  if (!page) return null;
  const { top = [], sections } = docContent(href);
  return (
    [
      `# ${docTitle(page)}`,
      page.text,
      `Page: ${addressOf(href)}`,
      ...top.flatMap((block) => print(block, 2)),
      ...sections.flatMap((s) => [`## ${s.title}`, ...s.blocks.flatMap((block) => print(block, 3))]),
    ].join("\n\n") + "\n"
  );
}

/** Every page of the docs and the design system in one file, for /llms-full.txt. */
export function llmsFullText() {
  return ALL.map((p) => docMarkdown(p.href)!).join("\n");
}

/** A page from what an agent is likely to write: "installation", "docs/installation.md", its whole address. */
export function findDoc(asked: string) {
  const path = asked.trim().toLowerCase().replace(SITE_URL.toLowerCase(), "").replace(DOCS_ORIGIN.toLowerCase(), "").replace(/[#?].*$/, "").replace(/\.md$/, "").replace(/^\/+|\/+$/g, "");
  return ALL.find((p) => [`/${path}`, `/docs/${path}`, `/design-system/${path}`].includes(p.href));
}
