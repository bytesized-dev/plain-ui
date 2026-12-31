"use client";

import { Tabs as TabsPrimitive } from "radix-ui";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { PlugSparkleIcon } from "@/components/icons/plug-sparkle";
import { AGENT_LOGOS, ChatGPTIcon, ClaudeIcon } from "@/components/site/brand-icons";
import { PILL } from "@/components/site/filter-row";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { MCP_CLIENTS } from "@/lib/mcp-clients";
import { cn } from "@/lib/utils";

const LOGOS: typeof AGENT_LOGOS = { ...AGENT_LOGOS, claude: ClaudeIcon, chatgpt: ChatGPTIcon, other: PlugSparkleIcon };

/** How to connect the MCP server, one tab per client. Used on the docs page and in the dialog on a component page. */
export function McpSetup({ className }: { className?: string }) {
  return (
    <Tabs defaultValue={MCP_CLIENTS[0].id} className={cn("min-w-0 gap-4", className)}>
      <TabsPrimitive.List aria-label="Client" className="flex flex-wrap gap-1.5">
        {MCP_CLIENTS.map((c) => {
          const Logo = LOGOS[c.id];
          return (
            <TabsPrimitive.Trigger key={c.id} value={c.id} className={cn(PILL, "group/client gap-2")}>
              {Logo && <Logo className="size-3.5 text-ink group-aria-selected/client:text-page" />}
              {c.label}
            </TabsPrimitive.Trigger>
          );
        })}
      </TabsPrimitive.List>
      {/* Every client stays in the page, so whoever reads it as it is sent finds theirs. */}
      {MCP_CLIENTS.map((c) => (
        <TabsContent key={c.id} value={c.id} forceMount className="grid min-w-0 gap-3 data-[state=inactive]:hidden">
          <p className="text-[14px] leading-relaxed text-ink-2">{c.text}</p>
          {c.link && (
            <Button asChild variant="outline" size="sm" className="w-fit">
              <a href={c.link.href} {...(c.link.href.startsWith("https:") && { target: "_blank", rel: "noreferrer" })}>
                {c.link.label}
                <ArrowUpRightIcon />
              </a>
            </Button>
          )}
          {c.blocks.map((b) => (
            <CodeBlock key={b.name} name={b.name} code={b.code} className="min-w-0" />
          ))}
        </TabsContent>
      ))}
    </Tabs>
  );
}
