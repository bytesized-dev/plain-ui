import { docsSearch } from "@/lib/docs-search";

/* The pages of the docs with what they say, for the search. It is fetched when someone starts to search, so no page carries it. */
export function GET() {
  return Response.json(docsSearch());
}
