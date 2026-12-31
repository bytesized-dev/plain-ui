import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { Code } from "@/components/site/frame";
import { ShadcnCommand } from "@/components/site/install";
import type { Block, Card, TokenData } from "@/lib/docs/types";
import { RUNNERS } from "@/lib/install";

import { A, List, Sub, Table } from "./page";
import { preview } from "./previews";
import { Snippet } from "./snippet";
import { GroupLabel, Hex, TokenList, TokenRow } from "./tokens";

/** What runs on a page, by the name its content gives it. */
export type Demos = Record<string, React.ReactNode>;

/** A line of text with its `code`, **strong** words and [links](/docs). */
export function Text({ children }: { children: string }): React.ReactNode {
  return children.split(/(`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\))/).map((part, n) => {
    if (part.startsWith("`")) return <Code key={n}>{part.slice(1, -1)}</Code>;
    if (part.startsWith("**"))
      return (
        <strong key={n} className="font-medium text-ink">
          <Text>{part.slice(2, -2)}</Text>
        </strong>
      );
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return link ? (
      <A key={n} href={link[2]}>
        <Text>{link[1]}</Text>
      </A>
    ) : (
      part
    );
  });
}

function Cards({ cards, look }: { cards: Card[]; look: "start" | "rules" | "boxed" }) {
  const number = (n: number) => <span aria-hidden className="grid size-7 place-items-center rounded-full bg-fill font-mono text-[12px] text-ink-2 tabular-nums">{n + 1}</span>;
  if (look === "start")
    return (
      <ol className="grid gap-3 sm:grid-cols-3">
        {cards.map((c, n) => (
          <li key={c.title} className="grid">
            <Link href={c.href!} className="flex flex-col rounded-xl border border-line bg-surface p-4 shadow-card focus-ring">
              <span className="flex items-center justify-between">
                {number(n)}
                <span data-icon-trigger className="-m-2 p-2 text-ink-3">
                  <ArrowRightIcon className="size-4" />
                </span>
              </span>
              <span className="mt-5 block text-[15px] font-medium text-ink">{c.title}</span>
              <span className="mt-1 block text-[13.5px] leading-relaxed text-ink-2">{c.text}</span>
            </Link>
          </li>
        ))}
      </ol>
    );
  return (
    <ol className={look === "rules" ? "grid gap-x-8 gap-y-6 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2"}>
      {cards.map((c, n) =>
        look === "rules" ? (
          <li key={c.title} className="border-t border-line pt-4">
            <span className="font-mono text-[12px] text-ink-2">0{n + 1}</span>
            <h3 className="mt-1.5 text-[15px] font-medium text-ink">{c.title}</h3>
            <p className="mt-1 text-[14px]">{c.text}</p>
          </li>
        ) : (
          <li key={c.title} className="flex flex-col rounded-xl border border-line bg-surface p-5 shadow-card">
            {number(n)}
            <h3 className="mt-3.5 text-[15px] font-medium text-ink">{c.title}</h3>
            <p className="mt-1 text-[14px] leading-relaxed">{c.text}</p>
          </li>
        ),
      )}
    </ol>
  );
}

/* The answers are in the page while their question is shut, so a search engine and Find in page read them. */
function Questions({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-line">
      {items.map(({ q, a }) => (
        <details key={q} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-5 text-[15.5px] font-medium text-ink focus-ring [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDownIcon play="none" className="size-4 shrink-0 text-ink-2 transition-transform duration-(--motion-base) group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <p className="max-w-[64ch] pb-6 text-[14.5px] leading-relaxed">
            <Text>{a}</Text>
          </p>
        </details>
      ))}
    </div>
  );
}

function Tokens({ rows }: { rows: TokenData[] }) {
  return (
    <TokenList>
      {rows.map((r) => (
        <TokenRow
          key={r.name}
          {...preview(r.preview)}
          name={r.mono ? <span className="font-mono text-[13px]">{r.name}</span> : r.name}
          token={r.token}
          note={r.note}
          value={
            r.modes ? (
              <span className="flex flex-wrap gap-x-3 gap-y-1 sm:justify-end">
                <Hex value={r.modes.light} label="Light" />
                <Hex value={r.modes.dark} label="Dark" />
              </span>
            ) : (
              r.value
            )
          }
        />
      ))}
    </TokenList>
  );
}

async function One({ block, demos }: { block: Block; demos: Demos }): Promise<React.ReactNode> {
  if (typeof block === "string")
    return (
      <p>
        <Text>{block}</Text>
      </p>
    );
  if ("list" in block)
    return (
      <List
        items={block.list.map((item) => (
          <Text key={String(item)}>{[item].flat().join(" ")}</Text>
        ))}
      />
    );
  if ("code" in block) return <Snippet name={block.name} lang={block.lang} code={block.code} />;
  if ("command" in block)
    return (
      <div>
        <ShadcnCommand args={block.command} />
        {/* The tabs show one at a time. The others are here for whoever reads the page as it is sent. */}
        <span hidden>
          {Object.values(RUNNERS)
            .map((runner) => `${runner} shadcn@latest ${block.command}`)
            .join("\n")}
        </span>
      </div>
    );
  if ("table" in block)
    return (
      <Table head={block.table.head} cols={block.table.cols}>
        {block.table.rows.map((row) => (
          <tr key={row.join()}>
            {row.map((value, at) =>
              block.table.mono?.includes(at) ? (
                <td key={at} className="font-mono text-[12.5px] leading-relaxed break-words whitespace-pre-line text-ink">
                  {value}
                </td>
              ) : (
                <td key={at} className={at ? undefined : "text-ink"}>
                  <Text>{value}</Text>
                </td>
              ),
            )}
          </tr>
        ))}
      </Table>
    );
  if ("sub" in block)
    return (
      <Sub id={block.id} title={block.sub}>
        <Blocks blocks={block.blocks} demos={demos} />
      </Sub>
    );
  if ("steps" in block)
    return (
      <ol className="relative grid gap-10">
        <span aria-hidden className="absolute top-3 bottom-3 left-[11.5px] w-px bg-line" />
        {block.steps.map((step, n) => (
          <li key={step.title} className="relative grid gap-3 pl-11 *:min-w-0">
            <span className="absolute top-0 left-0 grid size-6 place-items-center rounded-pill bg-ink text-[12px] font-semibold text-page tabular-nums ring-4 ring-page">{n + 1}</span>
            <h3 className="text-[15px] leading-6 font-medium text-ink">{step.title}</h3>
            <Blocks blocks={step.blocks} demos={demos} />
          </li>
        ))}
      </ol>
    );
  if ("cards" in block) return <Cards cards={block.cards} look={block.look} />;
  if ("faq" in block) return <Questions items={block.faq} />;
  if ("label" in block) return <GroupLabel>{block.label}</GroupLabel>;
  if ("tokens" in block) return <Tokens rows={block.tokens} />;
  return demos[block.demo];
}

export function Blocks({ blocks, demos }: { blocks: Block[]; demos: Demos }) {
  return blocks.map((block, n) => <One key={n} block={block} demos={demos} />);
}
