import { docMarkdown } from "@/lib/docs-markdown";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";

/*
 * A page of the docs or the design system as markdown. next.config.ts rewrites
 * /docs/<name>.md and /design-system/<name>.md here. One file per page is written at build time.
 */
export function generateStaticParams() {
  return [...DOC_PAGES, ...DESIGN_PAGES].map((p) => ({ path: p.href.slice(1).split("/") }));
}

export async function GET(_request: Request, { params }: RouteContext<"/api/markdown/pages/[...path]">) {
  const { path } = await params;
  const doc = docMarkdown(`/${path.join("/")}`);
  if (!doc) return new Response(`No page at /${path.join("/")}.\n`, { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(doc, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
