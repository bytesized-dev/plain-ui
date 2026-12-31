"use client";

/*
 * The one sidebar of the app shell: the guides and the prices, then the library. The section you are in is
 * open, and any other opens with its arrow. Under a section are its groups, never every item.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { PlainMark } from "@/components/blocks/plain-mark";
import { AppWindowIcon } from "@/components/icons/app-window";
import { BlocksIcon } from "@/components/icons/blocks";
import { BookOpenIcon } from "@/components/icons/book-open";
import { BotIcon } from "@/components/icons/bot";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { ComponentIcon } from "@/components/icons/component";
import { HistoryIcon } from "@/components/icons/history";
import { LayersIcon } from "@/components/icons/layers";
import { PackageIcon } from "@/components/icons/package";
import { PaletteIcon } from "@/components/icons/palette";
import { ShapesIcon } from "@/components/icons/shapes";
import { SparklesIcon } from "@/components/icons/sparkles";
import { TagIcon } from "@/components/icons/tag";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { listNow, onAddress } from "@/lib/address";
import { WHOLE_PAGES } from "@/lib/ahead";
import type { AppNav, NavIcon, NavLink, NavSection } from "@/lib/app-nav";
import { IS_PREVIEW } from "@/lib/site";
import { cn } from "@/lib/utils";

import { LegalLine } from "./legal-line";
import { Logo } from "./logo";
import { LogoTile } from "./logo-tile";
import { OfferCard } from "./offer-card";
import { ProBadge } from "./pro-badge";
import { useHome } from "./use-home";

const ICONS: Record<NavIcon, React.ComponentType<{ className?: string }>> = {
  docs: BookOpenIcon,
  design: LayersIcon,
  pro: SparklesIcon,
  pricing: TagIcon,
  changelog: HistoryIcon,
  /* The logo in one colour, like the icons around it. It is on every page already, so it adds nothing to load. */
  landing: ({ className }) => <PlainMark mono className={className} />,
  products: PackageIcon,
  screens: AppWindowIcon,
  blocks: BlocksIcon,
  components: ComponentIcon,
  icons: ShapesIcon,
  gradients: PaletteIcon,
  skills: BotIcon,
};

export const under = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

const ROW = "flex min-w-0 items-center rounded-lg text-ink-2 transition-colors duration-(--motion-fast) hover:bg-hover hover:text-ink focus-ring-inset";
const ON = "bg-raised text-ink shadow-raised hover:bg-raised";
const prefetch = WHOLE_PAGES ? false : undefined;

/** Whether the address is the one of a link: its page, and what the link asks of it after ? and #. */
function isAt(href: string, path: string, asked: string) {
  const to = new URL(href, "http://here");
  if (!to.search && !to.hash) return under(path, to.pathname);
  if (path !== to.pathname) return false;
  const [search, hash = ""] = asked.split("#");
  const params = new URLSearchParams(search);
  return [...to.searchParams].every(([key, value]) => params.get(key) === value) && (!to.hash || to.hash === `#${hash}`);
}

/* A press on a link to the page you are on changes only what comes after ? or #. Next would say nothing of a #, so the list on the page would not hear of it. */
function stay(event: React.MouseEvent<HTMLAnchorElement>) {
  const to = new URL(event.currentTarget.href);
  /* A picked icon writes itself into the address, and that is still the page of the icons. */
  const here = window.location.pathname;
  const same = to.pathname === here || (to.pathname === "/icons" && here.startsWith("/icons/"));
  if (!same || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  /* A kind of icon keeps the pick. "Icons" itself starts over. */
  if (to.pathname !== here && to.hash) to.pathname = here;
  window.history.pushState(null, "", to);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** How many there are, free and Pro, as in the Library menu. */
const Count = ({ count }: { count: number }) => <span className="text-[11.5px] text-ink-2 tabular-nums">{count.toLocaleString("en")}</span>;

function Item({ item, on }: { item: NavLink; on: boolean }) {
  return (
    <li>
      <Link href={item.href} data-closes-menu prefetch={prefetch} onClick={stay} aria-current={on ? "page" : undefined} className={cn(ROW, "h-7.5 gap-2 px-2 text-[13px]", on && ON)}>
        {item.logo && <LogoTile logo={item.logo} className="size-4.5 shrink-0" />}
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        {item.pro && <ProBadge small />}
        {item.count !== undefined && <Count count={item.count} />}
      </Link>
    </li>
  );
}

function Section({ section, here, path, asked, open, onToggle }: { section: NavSection; /** The page is in this one. */ here: boolean; path: string; asked: string; open: boolean; onToggle: () => void }) {
  const Drawn = ICONS[section.icon];
  const current = section.items?.find((item) => isAt(item.href, path, asked));
  /* The section's own row is on, unless one under it is in sight and on. */
  const on = here && (!current || !open);
  return (
    <li className={cn(section.sells && "pro:hidden", section.member && "visitor:hidden")}>
      <div className="relative flex">
        <Link href={section.href} data-closes-menu prefetch={prefetch} onClick={stay} aria-current={on && path === section.href ? "page" : undefined} className={cn(ROW, "h-8 flex-1 gap-2.5 px-2.5", section.items && "pe-9", on && ON)}>
          <Drawn className="size-4.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{section.title}</span>
          {section.count !== undefined && <Count count={section.count} />}
        </Link>
        {section.items && (
          <button type="button" aria-label={`List ${section.title}`} aria-expanded={open} onClick={onToggle} className="absolute end-0 top-0 grid size-8 cursor-pointer place-items-center rounded-lg text-ink-3 transition-colors hover:text-ink focus-ring-inset">
            <ChevronRightIcon className={cn("size-3.5 transition-transform duration-(--motion-slow) ease-plain motion-reduce:transition-none", open && "rotate-90")} />
          </button>
        )}
      </div>
      {section.items && (
        <Collapsible open={open}>
          <CollapsibleContent>
            <ul className="ms-[18px] mt-0.5 mb-1 grid gap-0.5 border-s border-line ps-2.5">
              {section.items.map((item) => (
                <Item key={item.href} item={item} on={current === item} />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}
    </li>
  );
}

/** The page someone is on, which is the list while something of it is open. */
function useListPath() {
  const path = usePathname();
  return useSyncExternalStore(onAddress, listNow, () => undefined) ?? path;
}

/** The two lists. It is the sidebar of a wide window and part of the menu of a small one. */
export function AppNavList({ nav }: { nav: AppNav }) {
  const path = useListPath();
  const asked = useSyncExternalStore(onAddress, () => window.location.search + window.location.hash, () => "");
  /* One list is open at a time: the one of where you are, or the one opened by hand since. "" is all shut. */
  const [opened, setOpened] = useState<string>();
  /* The changelog is a page of the docs with a row of its own, so the longest address wins. */
  const here = [...nav.pages, ...nav.library].filter((section) => under(path, section.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const [seen, setSeen] = useState(here);
  if (seen !== here) {
    setSeen(here);
    setOpened(undefined);
  }
  const list = (sections: NavSection[]) => (
    <ul className="grid gap-0.5">
      {sections.map((section) => {
        const open = section.href === (opened ?? here);
        return <Section key={section.href} section={section} here={section.href === here} path={path} asked={asked} open={open} onToggle={() => setOpened(open ? "" : section.href)} />;
      })}
    </ul>
  );
  return (
    <nav aria-label="Main" className="text-[13.5px]">
      {list(nav.pages)}
      <p className="px-2.5 pt-5 pb-1.5 text-[12px] text-ink-2">Library</p>
      {list(nav.library)}
    </nav>
  );
}

export function AppSidebar({ nav }: { nav: AppNav }) {
  const path = useListPath();
  const home = useHome();
  const scroller = useRef<HTMLDivElement>(null);

  /* Keep the current link in sight. This moves the sidebar's own scroll, never the page. */
  useEffect(() => {
    const box = scroller.current;
    const on = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !on) return;
    const a = on.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.top < b.top + 8 || a.bottom > b.bottom - 8) box.scrollTop += a.top - b.top - (b.height - a.height) / 2;
  }, [path]);

  /* It keeps its width and slides out as one piece, so nothing in it moves on the way (app/site.css). */
  return (
    <div data-sidebar data-silent className="fixed inset-y-0 left-0 z-42 hidden w-[264px] flex-col bg-canvas px-3 pt-2 lg:flex print:hidden">
      {/* As high as the bar of the panel, and as far from the top, so the name and the search are on one line. */}
      <div className="flex h-14 shrink-0 items-center gap-2 ps-2.5">
        <Logo mark="size-5" href={home} />
        {IS_PREVIEW && <p className="rounded-pill border border-line bg-surface px-2 py-0.5 text-[11.5px] font-medium text-warn-ink">Staging</p>}
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-y-none pt-1 pb-3 [scrollbar-width:none]">
        <AppNavList nav={nav} />
      </div>
      <OfferCard folds />
      <div data-sidebar-foot className="shrink-0">
        <LegalLine className="px-2.5 pt-3 pb-2" />
      </div>
    </div>
  );
}
