import { library } from "@/lib/library";
import { moreFile } from "@/lib/more-data";

/* Every screen and block with what it is about, for "More like this". It is fetched when someone gets near that list, so no page carries it. */
const FILE = moreFile(library());

export function GET() {
  return Response.json(FILE);
}
