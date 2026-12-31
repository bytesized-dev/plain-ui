import { highlight } from "@/lib/highlight";
import { SOURCES, sourceOf } from "@/lib/item-source";

/*
 * The file of a free screen, or of a part of a free whole app, as highlighted markup for its Code tab. It is up
 * to 370 KB, so the page asks for it when someone wants it. An agent reads a screen in /screens/<name>.md.
 */
export function generateStaticParams() {
  return [...SOURCES.keys()].map((name) => ({ name }));
}

export async function GET(_request: Request, { params }: RouteContext<"/api/source/[name]">) {
  const code = sourceOf((await params).name);
  const headers = { "Content-Type": "text/plain; charset=utf-8" };
  if (code === undefined) return new Response(`Nothing free is named "${(await params).name}".\n`, { status: 404, headers });
  return new Response(await highlight(code), { headers });
}
