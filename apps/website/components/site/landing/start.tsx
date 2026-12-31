import Link from "next/link";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { ClaudeCodeIcon, CodexIcon, CursorIcon, GeminiIcon, VSCodeIcon } from "@/components/site/brand-icons";
import type { NavCounts } from "@/lib/nav-counts";
import { findProScreen, picturesOf, type Picture } from "@/lib/pro";
import { shotOf } from "@/lib/shots";
import { SCREEN_COUNT } from "@/lib/screens";
import { cn } from "@/lib/utils";

import { CARD_TITLE } from "./look";
import { AgentTalk, AppDeck, BlockPuzzle, LiveParts, type Ask } from "./start-live";

const phone = (name: string): Picture => (findProScreen(name) ? picturesOf(name).phone! : shotOf(name).phone);
/* Only the ones that stand out in a small picture: strong colours, photos, charts and maps. Three columns of phones, each long enough to be drawn twice and go round. */
const PHONES = [
  ["cover-booking-screen", "iris-invest-screen", "vibe-images-screen", "meadow-home-screen"],
  ["confetti-booking-screen", "atrium-booking-screen", "midnight-business-screen", "wallpaper-board-screen"],
  ["arena-booking-screen", "lime-onboarding-screen", "reel-footage-screen", "hearth-mortgage-screen"],
].map((column) => column.map(phone));
const BLOCKS = ["alcove-colour-picker", "trellis-gift-art", "vane-replay-player", "loft-picture-brush", "gantry-alert-chart", "trellis-week-art", "alcove-shop", "coffer-cards"].map((name) => picturesOf(name).light!);
const APPS = ["alcove-collection-screen", "trellis-calendar-screen", "vane-big-screen", "loft-images-screen"].map((name) => picturesOf(name).light!);
/* The agent finds only what is free, so these are free screens. */
const ASKS: Ask[] = [
  { ask: "Add a sign in page", file: "sky-auth-screen" },
  { ask: "I need a project board", file: "wallpaper-board-screen" },
  { ask: "Welcome new people", file: "lime-onboarding-screen" },
  { ask: "Now a checkout", file: "glacier-checkout-screen" },
].map(({ ask, file }) => ({ ask, file: `${file}.tsx`, found: `${SCREEN_COUNT} free screens`, picture: phone(file) }));
const AGENTS = [ClaudeCodeIcon, CodexIcon, GeminiIcon, CursorIcon, VSCodeIcon];

function Shot({ picture, className, sizes = "400px" }: { picture: Picture; className?: string; sizes?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already
  return <img src={picture.src} srcSet={picture.srcSet} sizes={sizes} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" className={cn("block h-auto w-full", className)} />;
}

/** The ways in: a card in its own colour for each kind of thing, with the real things on it. */
export function Start({ counts, icons }: { counts: NavCounts; icons: React.ReactNode[] }) {
  const n = (href: keyof NavCounts) => counts[href].toLocaleString("en-US");
  const ways = [
    {
      title: "Screens",
      line: `${n("/screens")} whole pages, from sign in to checkout`,
      href: "/screens",
      wide: true,
      art: (
        <div className="ld-phones">
          {PHONES.map((column, at) => (
            <div key={at}>
              {[...column, ...column].map((picture, k) => (
                <Shot key={k} picture={picture} sizes="170px" />
              ))}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Components",
      line: `${n("/components")} parts that already work`,
      href: "/components",
      art: <LiveParts />,
    },
    {
      title: "Icons",
      line: `${n("/icons")} drawn and animated by us`,
      href: "/icons",
      art: (
        <div className="ld-icons">
          {icons.map((icon, at) => (
            <span key={at} style={{ "--n": (at % 6) + Math.floor(at / 6) } as React.CSSProperties}>
              {icon}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: "Whole apps",
      line: `${n("/products")} finished products, with every page`,
      href: "/products",
      wide: true,
      art: <AppDeck apps={APPS} />,
    },
    {
      title: "Blocks",
      line: `${n("/blocks")} pieces, cut from real apps`,
      href: "/blocks",
      wide: true,
      art: <BlockPuzzle blocks={BLOCKS} />,
    },
    {
      title: "Your agent",
      line: "Connect it once, then just ask",
      href: "/docs/mcp",
      art: <AgentTalk asks={ASKS} logos={AGENTS.map((Logo, k) => <Logo key={k} />)} />,
    },
  ];
  return (
    <ul role="list" className="grid gap-3.5 lg:grid-cols-12 lg:gap-4">
      {ways.map((way, tone) => (
        <li key={way.href} className={way.wide ? "lg:col-span-7" : "lg:col-span-5"}>
          <Link href={way.href} data-tone={tone} className="ld-way group relative isolate flex h-[340px] flex-col overflow-hidden rounded-[20px] p-6 focus-ring sm:p-7">
            <h3 className={CARD_TITLE}>{way.title}</h3>
            <p className={cn("mt-1.5 max-w-[180px] text-[14px] leading-5 font-medium text-balance opacity-75", tone === 1 && "max-sm:max-w-[150px]")}>{way.line}</p>
            <span className="absolute top-5 right-5 z-10 grid size-9 place-items-center rounded-full bg-(--on) text-white sm:top-6 sm:right-6">
              <ArrowUpRightIcon className="size-4" />
            </span>
            <div aria-hidden className="ld-art">
              {way.art}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
