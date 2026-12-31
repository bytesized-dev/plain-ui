import Link from "next/link";

import { PlainMark } from "@/components/blocks/plain-mark";
import { AgentTalk, type AgentAsk } from "@/components/site/home-agent";
import { ClaudeCodeIcon, CodexIcon, CursorIcon, GeminiIcon, VSCodeIcon } from "@/components/site/brand-icons";
import { partsOfKind, picturesOf, type Picture, type ProProduct } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { LINE, NAME } from "./look";
import { Steps, type Step } from "./steps";

/* Where each one stands around the mark, in the box of 400 by 260 that the lines are drawn in. */
const AGENTS = [
  { name: "Claude Code", Logo: ClaudeCodeIcon, x: 58, y: 52 },
  { name: "Codex", Logo: CodexIcon, x: 342, y: 52 },
  { name: "Gemini", Logo: GeminiIcon, x: 34, y: 196 },
  { name: "Grok Build", Logo: CursorIcon, x: 200, y: 226 },
  { name: "VS Code", Logo: VSCodeIcon, x: 366, y: 196 },
];

function Shot({ picture, className, sizes }: { picture: Picture; className?: string; sizes: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already
  return <img src={picture.src} srcSet={picture.srcSet} sizes={sizes} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" className={cn("block h-auto w-full", className)} />;
}

/** The steps of one app, in the order someone meets them. */
export function stepsOf(product: ProProduct, steps: [name: string, line: string, screen: string][]): Step[] {
  const screens = partsOfKind(product, "screen");
  return steps.map(([name, line, screen]) => {
    if (!screens.some((one) => one.name === screen)) throw new Error(`${product.name} has no screen ${screen}.`);
    const { light, dark, phone, phoneDark } = picturesOf(screen);
    return { name, line, wide: { light: (light ?? dark)!, dark: (dark ?? light)! }, phone: { light: phone!, dark: phoneDark ?? phone! } };
  });
}

/** What the kit does, in cards that show it while it happens. */
export function Does({ rounds, steps, look }: { rounds: AgentAsk[]; steps: Step[]; look: { light: Picture; dark: Picture } }) {
  const card = "ld-does relative flex flex-col overflow-hidden rounded-[20px] p-6 sm:p-8";
  return (
    <ul role="list" className="grid gap-3.5 lg:grid-cols-12 lg:gap-4">
      <li className={cn(card, "lg:col-span-7")}>
        <div aria-hidden className="ld-talk -mx-2 mb-6 h-[426px] overflow-hidden rounded-2xl sm:mx-0 sm:h-[450px]">
          <p className="flex h-11 items-center gap-2 border-b border-line px-5 text-[13px] text-ink-2">
            <ClaudeCodeIcon className="size-4" /> Your agent
          </p>
          <div className="[&>div]:bg-transparent">
            <AgentTalk rounds={rounds} />
          </div>
        </div>
        <h3 className={cn(NAME, "mt-auto")}>Your agent builds with it</h3>
        <p className={LINE}>Ask for a page in your own words. It finds a free one, adds the code and connects it.</p>
      </li>
      <li className={cn(card, "lg:col-span-5")}>
        <div aria-hidden className="ld-edit mb-6 flex-1">
          <div className="ld-edit-view">
            <span className="ld-edit-card">
              <span>
                Team plan <b>$24</b>
              </span>
              <i>
                <u />
              </i>
              <span>8 of 12 seats</span>
              <em>Add a seat</em>
            </span>
          </div>
          <pre className="ld-edit-code">
            <span>tokens.css</span>
            {"  --brand: "}
            <b className="ld-say">
              <b>blue;</b>
              <b>black;</b>
              <b>navy;</b>
            </b>
            {"\n  --radius: "}
            <b className="ld-say">
              <b>8px;</b>
              <b>28px;</b>
              <b>0px;</b>
            </b>
          </pre>
        </div>
        <h3 className={NAME}>The code is yours</h3>
        <p className={LINE}>Every part is a file in your project. Change one line, and all your screens follow.</p>
      </li>
      <li className="ld-does relative overflow-hidden rounded-[20px] lg:col-span-12">
        <Steps steps={steps}>
          <h3 className={NAME}>Every step is there</h3>
          <p className={LINE}>One app, from the first sign in to the receipt.</p>
        </Steps>
      </li>
      <li className={cn(card, "lg:col-span-7")}>
        <div aria-hidden className="ld-wipe mb-6">
          <Shot picture={look.light} sizes="700px" />
          <Shot picture={look.dark} sizes="700px" />
          <i />
        </div>
        <h3 className={cn(NAME, "mt-auto")}>Light, dark and small</h3>
        <p className={LINE}>Each one is made for both, and for a phone. You don&apos;t build anything twice.</p>
      </li>
      <li className={cn(card, "lg:col-span-5")}>
        <div aria-hidden className="ld-hub mb-6">
          <svg viewBox="0 0 400 260">
            {AGENTS.map(({ name, x, y }, n) => {
              const line = `M${x} ${y}Q${x} 126 200 126`;
              return (
                <g key={name}>
                  <path d={line} />
                  <path d={line} pathLength={100} style={{ "--n": n } as React.CSSProperties} />
                </g>
              );
            })}
          </svg>
          {AGENTS.map(({ name, Logo, x, y }) => (
            <span key={name} style={{ left: `${x / 4}%`, top: `${y / 2.6}%` }}>
              <Logo />
            </span>
          ))}
          <b>
            <PlainMark mono />
          </b>
        </div>
        <h3 className={cn(NAME, "mt-auto")}>Works with the agent you have</h3>
        <p className={LINE}>
          {AGENTS.map(({ name }) => name).join(", ")}, or{" "}
          <Link href="/docs/mcp" className="rounded-sm text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink focus-ring">
            any other with MCP
          </Link>
          .
        </p>
      </li>
    </ul>
  );
}
