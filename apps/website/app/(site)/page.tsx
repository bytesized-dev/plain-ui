import "../landing-machine.css";

import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { BalloonIcon } from "@/components/icons/balloon";
import { BasketballIcon } from "@/components/icons/basketball";
import { BurgerIcon } from "@/components/icons/burger";
import { CameraIcon } from "@/components/icons/camera";
import { CatIcon } from "@/components/icons/cat";
import { CheckIcon } from "@/components/icons/check";
import { CoffeeIcon } from "@/components/icons/coffee";
import { DiceIcon } from "@/components/icons/dice";
import { FireworksIcon } from "@/components/icons/fireworks";
import { GiftIcon } from "@/components/icons/gift";
import { GuitarIcon } from "@/components/icons/guitar";
import { HeartIcon } from "@/components/icons/heart";
import { PartyPopperIcon } from "@/components/icons/party-popper";
import { PlaneIcon } from "@/components/icons/plane";
import { RocketIcon } from "@/components/icons/rocket";
import { SunglassesIcon } from "@/components/icons/sunglasses";
import { TrophyIcon } from "@/components/icons/trophy";
import { UmbrellaIcon } from "@/components/icons/umbrella";
import { VinylIcon } from "@/components/icons/vinyl";
import { HomeQuestions } from "@/components/site/home-questions";
import { Does, stepsOf } from "@/components/site/landing/does";
import { LandingHero } from "@/components/site/landing/hero";
import { RestAway } from "@/components/site/landing/rest-away";
import { LibrarySample } from "@/components/site/landing/library-sample";
import { GLASS, PILL_SMALL, ROOM, SOLID, TEXT, TITLE } from "@/components/site/landing/look";
import { Machine } from "@/components/site/landing/machine";
import { Finale } from "@/components/site/landing/finale";
import { Price } from "@/components/site/landing/price";
import { ProCards } from "@/components/site/landing/pro-cards";
import { Start } from "@/components/site/landing/start";
import { Zero } from "@/components/site/landing/zero";
import { EarlyScript } from "@/components/site/early-script";
import { HomeSearch, type HomeQuery } from "@/components/site/home-search";
import { MemberHome } from "@/components/site/member-home";
import { ProductIcon } from "@/components/site/product-icon";
import { Section } from "@/components/site/section";
import { COUNT } from "@/lib/catalog";
import { ICONS as FREE_ICONS } from "@/lib/icons";
import { terminalClients } from "@/lib/mcp-clients";
import { navCounts } from "@/lib/nav-counts";
import { FREE_APPS, FREE_APP_COUNT, findProScreen, findProduct, picturesOf } from "@/lib/pro";
import { findsScript } from "@/lib/finds-script";
import { SCREEN_COUNT, findScreen } from "@/lib/screens";
import { shotOf } from "@/lib/shots";
import { cn } from "@/lib/utils";

/* Section has room at its sides already, so its parts take the column of 1184px. */
const PART = `${ROOM} px-4 sm:px-8 lg:px-8`;
const INSIDE = "mx-auto w-full max-w-[1184px]";

export const metadata: Metadata = {
  title: { absolute: "Plain UI: real product screens for React, with the code" },
  description: "Sign up, onboarding, the app, billing and settings as React code you own. Install a free screen with the shadcn CLI, or start from a whole app.",
};

/* What the search says in turn, how the title over it ends then, and what it finds. A wide page and a phone take turns, so every search has them in the same places. */
const SEARCHES: { words: string; needs: string; finds: string[] }[] = [
  { words: "Sign in", needs: "a sign in page.", finds: ["grid-auth", "sky-auth", "panel-auth", "wave-auth", "lilac-auth", "dialog-auth"] },
  { words: "Checkout", needs: "a checkout.", finds: ["glacier-checkout", "till-checkout", "claret-checkout", "brick-checkout", "stitch-checkout", "cinema-cancel"] },
  { words: "Onboarding", needs: "onboarding.", finds: ["tiles-onboarding", "chunky-onboarding", "mosaic-onboarding", "plum-onboarding", "deck-onboarding", "lime-onboarding"] },
  { words: "Booking", needs: "a booking page.", finds: ["fares-booking", "coach-booking", "mirror-booking", "confetti-booking", "cover-booking", "slot-booking"] },
  { words: "Money", needs: "a money page.", finds: ["harbor-books", "lime-transfer", "cobalt-stocks", "petal-swap", "midnight-business", "dusk-budget"] },
];
const QUERIES = SEARCHES.map(
  ({ words, needs, finds }): HomeQuery => ({
    words,
    needs,
    finds: finds.map((short, n) => {
      const id = `${short}-screen`;
      const pro = findProScreen(id)?.screen;
      const size = n % 2 ? "phone" : "wide";
      /* The small copy is enough for one that is never over 700 pixels wide. */
      const small = (picture: { src: string; width: number; height: number; srcSet?: string }) => ({ src: picture.srcSet?.split(" ")[0] ?? picture.src, width: picture.width, height: picture.height });
      const pictures = pro ? picturesOf(id) : undefined;
      return { id, title: (pro ?? findScreen(id))!.title, picture: small(pictures ? (size === "phone" ? pictures.phone! : pictures[pro!.mode]!) : shotOf(id)[size]) };
    }),
  }),
);

/* What the talk with the agent asks for, a round each. The first screen is the one it adds. All free, because the MCP server gives only what is free. */
const ASKS = [
  { ask: "Add a sign in page to my app", names: ["sky-auth-screen", "pill-auth-screen", "gallery-auth-screen"] },
  { ask: "Now the onboarding", names: ["lime-onboarding-screen", "mosaic-onboarding-screen", "plum-onboarding-screen"] },
  { ask: "I need a board for my projects", names: ["wallpaper-board-screen", "thread-issue-screen", "meadow-home-screen"] },
  { ask: "And an inbox for my team", names: ["linen-support-screen", "record-crm-screen", "pastel-calendar-screen"] },
].map(({ ask, names }) => ({ ask, item: names[0], found: names.map((name) => shotOf(name).phone) }));

/* The words and logos that take turns in the headline: our products, and the agents that take our MCP server. */
const APPS = (
  [
    ["booking-app", "booking"],
    ["payments-app", "payment"],
    ["ai-assistant-app", "AI chat"],
    ["product-analytics-app", "analytics"],
    ["business-account-app", "banking"],
    ["code-review-app", "code review"],
    ["forms-and-surveys-app", "survey"],
  ] as const
).map(([slug, word]) => ({ word, logo: <ProductIcon slug={slug} /> }));
const CLIENTS = terminalClients().map(({ id, label }) => ({ id, label }));
const COUNTS = navCounts();
const THINGS = Object.values(COUNTS).reduce((sum, one) => sum + one, 0);

/* The booking app, from someone who is new to the bill at the end of a visit. */
const STEPS = stepsOf(findProduct("booking-app")!, [
  ["Sign in", "A code by email, or one press.", "trellis-auth-screen"],
  ["Set up", "Open hours, prices and people.", "trellis-setup-screen"],
  ["Home", "What today looks like.", "trellis-home-screen"],
  ["Calendar", "Every visit, for each person.", "trellis-calendar-screen"],
  ["Your page", "Where customers book.", "trellis-venue-screen"],
  ["Checkout", "The bill, with a tip.", "trellis-checkout-screen"],
  ["Receipt", "Sent as soon as it is paid.", "trellis-receipt-screen"],
]);
const FEED = picturesOf("alcove-feed-screen");
const LOOK = { light: FEED.light!, dark: FEED.dark! };

/* The icons with the most to see when they play. */
const WALL = [RocketIcon, CatIcon, CameraIcon, FireworksIcon, CoffeeIcon, VinylIcon, PlaneIcon, HeartIcon, UmbrellaIcon, TrophyIcon, PartyPopperIcon, BasketballIcon, GuitarIcon, BurgerIcon, BalloonIcon, SunglassesIcon, DiceIcon, GiftIcon];
function Top({ title, children, className }: { title: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <header className={className}>
      <h2 className={TITLE}>{title}</h2>
      {children && <p className={`${TEXT} mt-3 sm:mt-3.5`}>{children}</p>}
    </header>
  );
}

function Landing() {
  return (
    <RestAway data-landing className="[overflow-wrap:break-word]">
      <LandingHero apps={APPS} agents={CLIENTS}>
        <LibrarySample />
      </LandingHero>
      <Section id="search" className={PART} inner={INSIDE}>
        {/* A browser runs it only in a page that just came. After a click inside the site the row does it by itself. */}
        <EarlyScript code={findsScript(QUERIES.length)} />
        <HomeSearch queries={QUERIES} total={THINGS} title={`${TITLE} mb-7 text-center sm:mb-10`} />
      </Section>
      <Section id="start" className={PART} inner={INSIDE}>
        <Top title="Start with Plain UI" className="mb-7 text-center sm:mb-10">
          Take one icon, one screen or a whole app.
        </Top>
        <Start counts={COUNTS} icons={WALL.map((Icon, n) => <Icon key={n} play="none" />)} />
      </Section>
      <Section id="library" className={PART} inner={INSIDE}>
        <Top title="What Plain UI does" className="mb-7 text-center sm:mb-10">
          You see it work first. Then you add the code.
        </Top>
        <Does rounds={ASKS} steps={STEPS} look={LOOK} />
      </Section>
      <Section id="machine" className={PART} inner={INSIDE}>
        <Top title="Meet the screen machine" className="mb-7 text-center sm:mb-10">
          Press a key or turn the dial. Every screen takes your look.
        </Top>
        <Machine />
      </Section>
      <Section id="price" className={PART} inner={`${INSIDE} text-center`}>
        <h2 className="text-[15px] leading-[1.4] font-medium text-ink-2 sm:text-[17px]">Free to start, also for work</h2>
        <Zero />
        <ul role="list" className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] text-ink-2 sm:mt-8">
          {[`${FREE_APPS.length} whole app`, `${SCREEN_COUNT} more screens`, `${COUNT + FREE_APP_COUNT.components} components`, `${FREE_ICONS.length} icons`].map((one) => (
            <li key={one} className="flex items-center gap-2">
              <CheckIcon play="none" className="size-4 text-brand" />
              {one}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/docs/installation" className={cn(PILL_SMALL, SOLID)}>
            Get started
          </Link>
          <Link href="/pro" className={cn(PILL_SMALL, GLASS)}>
            What Pro adds <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </Section>
      {/* No Section here: it moves its parts, and the cards could not stick to the window then. */}
      <section id="pro" className={PART}>
        <div className={INSIDE}>
          <Top title="Plain Pro for whole apps" className="mb-7 text-center sm:mb-10">
            Take a finished app and put your own name on it.
          </Top>
          <ProCards />
        </div>
      </section>
      <Section id="pricing" className={cn(PART, "relative isolate")} inner={INSIDE}>
        <Top title="Start free. Pay once." className="mb-7 text-center sm:mb-10">
          Pro is one price for everything in it.
        </Top>
        <Price />
      </Section>
      <Section id="questions" className={PART} inner="mx-auto w-full max-w-[960px]">
        <Top title="Questions" className="mb-7 text-center sm:mb-10" />
        <HomeQuestions />
      </Section>
      <Finale />
    </RestAway>
  );
}

/*
 * The landing page is for a visitor. Someone who is signed in goes to the library (member-home.tsx), and `member-away:` in
 * globals.css keeps the landing page from showing on the way, unless they asked for it (LANDING in lib/accounts.ts), so the page stays a file with no server behind it.
 */
export default function Home() {
  return (
    <>
      <MemberHome />
      <div className="member-away:hidden">
        <Landing />
      </div>
    </>
  );
}
