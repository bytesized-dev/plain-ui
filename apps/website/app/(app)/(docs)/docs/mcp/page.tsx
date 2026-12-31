import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";
import { McpSetup } from "@/components/docs/mcp-setup";
import { Command } from "@/components/site/copy";
import { MCP_URL } from "@/lib/site";

export const metadata: Metadata = docMeta("/docs/mcp");

export default function Page() {
  return <DocPage href="/docs/mcp" demos={{ address: <Command value={MCP_URL} className="[&>span:first-child]:hidden" />, clients: <McpSetup /> }} />;
}
