import { llmsFullText } from "@/lib/docs-markdown";

/* The docs and the design system in one file, for a model that reads them all at once. */
export function GET() {
  return new Response(llmsFullText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
