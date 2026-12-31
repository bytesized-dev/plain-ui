import { drawingsOf } from "@/components/docs/icon-outlines";
import { ICON_CATEGORIES } from "@/lib/icons";
import { LISTED } from "@/lib/listed-icons";

/* The drawings of one category. /icons asks for them when someone gets near it, so the page does not carry them all.
   "all" is the list of every icon, for the page of one icon, which does not carry it either. */
export function generateStaticParams() {
  return [...ICON_CATEGORIES.map((c) => ({ category: c.id })), { category: "all" }];
}

export async function GET(_request: Request, { params }: RouteContext<"/api/icons/[category]">) {
  const { category } = await params;
  if (category === "all") return Response.json(LISTED);
  const found = ICON_CATEGORIES.find((c) => c.id === category);
  return found ? Response.json(drawingsOf(found.id)) : Response.json({ error: `No category named "${category}".` }, { status: 404 });
}
