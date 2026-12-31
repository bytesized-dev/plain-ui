import { shapesOfIcons } from "@/lib/icon-shapes";

/* The drawing of every icon, for the search. It comes after /api/library, so the words don't wait for it. */
export function GET() {
  return Response.json(shapesOfIcons());
}
