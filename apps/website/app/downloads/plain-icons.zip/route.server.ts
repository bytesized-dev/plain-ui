import { iconsZip } from "@/lib/icons-zip";

/* On Cloudflare this is a file that scripts/cloudflare.ts writes. */
export function GET() {
  return new Response(new Uint8Array(iconsZip()), { headers: { "Content-Type": "application/zip" } });
}
