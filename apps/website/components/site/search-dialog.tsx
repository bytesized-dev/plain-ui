"use client";

import { createContext, useContext, useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Dialog as DialogPrimitive } from "radix-ui";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { BookOpenIcon } from "@/components/icons/book-open";
import { HashIcon } from "@/components/icons/hash";
import { MoonIcon } from "@/components/icons/moon";
import { SearchIcon } from "@/components/icons/search";
import { SunIcon } from "@/components/icons/sun";
import { XIcon } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { find, grouped, passage, readAhead, sectionOf, wordsOf, type Hit, type SectionId } from "@/lib/find";
import type { Entry } from "@/lib/library";
import { isOnList, isShown } from "@/lib/list-match";
import { getListPage, readListQuery, subscribeListPage, writeListQuery } from "@/lib/list-query";
import { addRecent, clearRecent, getRecent, getServerRecent, subscribeRecent } from "@/lib/recent";
import { useEntries, useIconShapes } from "@/lib/use-library";
import { LIGHT_MODE } from "@/lib/light-mode";
import { note } from "@/lib/note";
import type { Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

import "@/app/search.css";

import { useCloseOnLeave } from "./leave";
import { useLook } from "./look";
import { BAR } from "./main-nav";
import { ProIconSmall } from "@/components/docs/pro-icon";
import { ProBadge } from "./pro-badge";
import type { Place } from "./search";
import { SEARCH_ALL, SEARCH_SCOPES, type ScopeId, type SearchScope } from "./search-scopes";
import { Thumb } from "./thumb";

type Props = {
  scope?: ScopeId | SearchScope;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  /** Where the button in the bar is. The window grows out of it and goes back into it. */
  from?: Place;
  /** That button once more, to look at. The window turns into it on its way back. */
  face?: React.ReactNode;
  /** Enter was pressed while this was on its way. */
  entered?: boolean;
};

const scopeOf = (scope: ScopeId | SearchScope): SearchScope => (typeof scope === "string" ? SEARCH_SCOPES[scope] : scope);

/* Before anyone types there are words to try, a few pictures and, in the docs, guides. What is found is a row each, so names
   stand under each other, and the pictures get large once someone asks for one kind. */
type Look = "rows" | "pictures" | "icons" | "pages" | "guides" | "cards";
const LAYOUT: Record<Look | "words", string> = {
  words: "flex flex-wrap gap-1.5 px-2 max-sm:gap-2",
  cards: "grid grid-cols-2 gap-1 max-sm:gap-y-3 sm:grid-cols-4",
  guides: "grid gap-0.5 sm:grid-cols-2",
  rows: "grid gap-0.5",
  pages: "grid gap-0.5",
  pictures: "grid grid-cols-2 gap-1 max-sm:gap-y-3 sm:grid-cols-3",
  icons: "grid grid-cols-3 gap-1 sm:grid-cols-6",
};
const layoutOf = (id: SectionId, alone: boolean): Look => (id === "icons" ? id : id === "guides" || id === "design" ? "pages" : alone && id !== "docs" ? "pictures" : "rows");
/* How many of a section show before "Show all". The first one is what was most likely meant. */
const FIRST = { rows: [5, 3], icons: [6, 6], pages: [8, 4] };
/* These are pictures with a name. On a phone they stand, two in a row. */
const CROPPED: Look[] = ["cards", "pictures"];
/** How many words and pages of before it shows. */
const LATELY = 4;
const VIEWED = "viewed";
/** With this many matches or fewer, a place of its own also offers to look in everything. */
const LITTLE = 5;
/** How many of a long list there are at first, and how many more come near its end. */
const PAGE = 60;
/** Above the options, with room for "Show all" at its end. */
const HEADING = "flex h-9 items-center gap-2 px-2 text-[12.5px] text-ink-2 max-sm:h-10 max-sm:text-[16px] max-sm:font-medium max-sm:text-ink";
const OPTION = "min-w-0 cursor-default rounded-xl outline-none scroll-my-12 aria-selected:bg-hover";
/* These stand on a tint already, so the one that is picked gets an edge too. */
const WORD = "flex h-8 max-w-full cursor-default items-center gap-2 rounded-pill bg-fill px-3 text-[13.5px] max-sm:h-10 max-sm:px-4 max-sm:text-[15px] outline-none scroll-my-12 aria-selected:bg-hover aria-selected:shadow-[inset_0_0_0_1px_var(--line-field)]";
/* What stands at the end of a heading. On a phone it takes a press as high as a finger. */
const TOUCH = "max-sm:top-2 max-sm:text-[14px] max-sm:after:absolute max-sm:after:-inset-2.5";
const ASIDE = cn(OPTION, "absolute top-1.5 right-0 flex h-6 cursor-pointer items-center rounded-pill px-2 text-[12.5px] text-ink-2 aria-selected:text-ink", TOUCH);
/* The arrows pass it by, because it can't be undone. Tab goes to it. */
const CLEAR = cn("absolute top-1.5 right-0 flex h-6 cursor-pointer items-center rounded-pill px-2 text-[12.5px] text-ink-2 transition-colors hover:bg-hover hover:text-ink focus-ring-inset", TOUCH);

const hrefOf = ({ entry, view }: Hit) => (view?.thumb ? `${entry.href}?view=${view.id}` : entry.href);
const hit = (entry: Entry): Hit => ({ entry, score: 0 });

/* The drawings of the icons, by address. They come after the words. */
const IconShapes = createContext<Record<string, string>>({});

/* A phone is all search: rows and pictures for a finger, and the page behind can't be seen. */
const PHONE = "(width < 40rem)";
const isPhone = () => window.matchMedia(PHONE).matches;
const onPhone = (change: () => void) => {
  const phone = window.matchMedia(PHONE);
  phone.addEventListener("change", change);
  return () => phone.removeEventListener("change", change);
};
const usePhone = () => useSyncExternalStore(onPhone, isPhone, () => false);

/* The Back of a phone closes what is open on its page. Where the browser has no word for that, it stays what it is. */
function useBack(open: boolean, close: () => void) {
  const back = useEffectEvent(close);
  useEffect(() => {
    const Watcher = (window as { CloseWatcher?: new () => EventTarget & { destroy: () => void } }).CloseWatcher;
    if (!open || !Watcher || !window.matchMedia("(pointer: coarse)").matches) return;
    const watcher = new Watcher();
    watcher.addEventListener("close", () => back());
    return () => watcher.destroy();
  }, [open]);
}

/** How far a finger has to pull the list down to close the search. */
const FAR = 96;
/** On a phone a finger that moves over the list puts the keyboard away, and one that pulls it down from its top closes the search. */
function usePull(open: boolean, panel: React.RefObject<HTMLElement | null>, close: () => void) {
  const done = useEffectEvent(close);
  useEffect(() => {
    const list = panel.current;
    const whole = list?.closest<HTMLElement>("[data-search]");
    if (!open || !list || !whole) return;
    /* Pulled away and opened again before it was gone. */
    whole.style.removeProperty("--pulled");
    let from: { x: number; y: number; pulls: boolean } | undefined;
    let far = 0;
    const start = ({ touches }: TouchEvent) => {
      const typing = (window.visualViewport?.height ?? innerHeight) < document.documentElement.clientHeight - 120;
      from = touches.length === 1 && isPhone() ? { x: touches[0].clientX, y: touches[0].clientY, pulls: list.scrollTop <= 0 && !typing } : undefined;
    };
    const move = ({ touches }: TouchEvent) => {
      if (!from) return;
      const [across, down] = [touches[0].clientX - from.x, touches[0].clientY - from.y];
      if (Math.abs(down) > 10 && document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
      /* Up or to the side first is not a pull. */
      if (!far && (down < 0 || Math.abs(across) > Math.abs(down))) from.pulls = false;
      if (!from.pulls) return;
      far = Math.max(0, down);
      whole.dataset.pulled = "";
      whole.style.setProperty("--pulled", `${far * 0.5}`);
    };
    const end = (e: TouchEvent) => {
      if (far) {
        delete whole.dataset.pulled;
        if (far > FAR && e.type === "touchend") done();
        else whole.style.removeProperty("--pulled");
      }
      from = undefined;
      far = 0;
    };
    list.addEventListener("touchstart", start, { passive: true });
    list.addEventListener("touchmove", move, { passive: true });
    list.addEventListener("touchend", end);
    list.addEventListener("touchcancel", end);
    return () => {
      list.removeEventListener("touchstart", start);
      list.removeEventListener("touchmove", move);
      list.removeEventListener("touchend", end);
      list.removeEventListener("touchcancel", end);
    };
  }, [open, panel]);
}

const useListPage = () => useSyncExternalStore(subscribeListPage, getListPage, () => null);

/* Without a graphics card the processor draws the blur, and that takes half of the pictures of a movement. The first time it
   opens says so, and from then on it does without. */
let heavy = false;
function useTiming(open: boolean) {
  useEffect(() => {
    if (!open || heavy) return;
    const gaps: number[] = [];
    let last = 0;
    let next = requestAnimationFrame(function time(now) {
      if (last) gaps.push(now - last);
      last = now;
      if (gaps.length < 8) next = requestAnimationFrame(time);
      else heavy = gaps.sort((a, b) => a - b)[4] > 34;
    });
    return () => cancelAnimationFrame(next);
  }, [open]);
}

/** What the site search opens. search.tsx loads it when it is needed. */
export function SearchDialog(props: Props) {
  const { open, from, face, scope = "all" } = props;
  const list = useListPage();
  useCloseOnLeave(open, props.onOpenChange);
  useTiming(open);
  useBack(open, () => props.onOpenChange(false));
  /** What had the focus before. It gets it back. */
  const before = useRef<HTMLElement | null>(null);
  /** Where the page goes on once the window is closed, in place of that. */
  const handed = useRef<(() => void) | undefined>(undefined);
  return (
    <Dialog open={open} onOpenChange={props.onOpenChange}>
      <DialogPortal>
        {/* A soft blur. A list page changes behind the search, so it stays sharp there. */}
        <DialogOverlay className={cn("search-shade", list ? "bg-overlay/50" : cn("bg-overlay sm:backdrop-brightness-75", !heavy && "sm:backdrop-blur-[6px]"))} />
        <DialogPrimitive.Content
          data-search
          data-grows={from ? "" : undefined}
          style={from && ({ "--from-left": `${from.left}px`, "--from-top": `${from.top}px`, "--from-width": `${from.width}px`, "--from-height": `${from.height}px`, "--from-icon": `${from.icon}px`, "--from-fill": from.fill, "--from-edge": from.edge, "--from-ink": from.ink, "--from-size": Math.min(0.2, from.width / Math.min(640, window.innerWidth - 32)) } as React.CSSProperties)}
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            const had = document.activeElement as HTMLElement | null;
            before.current = !had?.classList.contains("held") ? had : document.querySelector<HTMLElement>(".search-button[data-away]");
            handed.current = undefined;
            const field = (e.currentTarget as HTMLElement).querySelector("input");
            field?.focus({ preventScroll: true });
            field?.setSelectionRange(field.value.length, field.value.length);
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            /* What had it comes first, so a window that opens next gives it back there. */
            if (before.current?.isConnected) before.current.focus({ preventScroll: true });
            handed.current?.();
          }}
          /* A phone is all search. Elsewhere it is one dialog, in the same place on every page: in the middle of the window, a little above its centre. */
          className={cn(
            "search-box fixed inset-x-0 top-(--above,0px) z-51 mx-auto flex h-(--seen,100dvh) w-full flex-col text-[length:var(--fs-ui)] text-ink outline-none",
            "sm:top-[calc(var(--above,0px)+var(--to-top))] sm:right-auto sm:left-(--to-left) sm:mx-0 sm:h-auto sm:w-[min(640px,100vw-32px)] sm:[--to-left:max(16px,50vw-320px)] sm:[--to-top:min(var(--seen,100dvh)*0.14,132px)]",
            list ? "sm:[--most:440px]" : "sm:[--most:520px]",
          )}
        >
            {from && (
              <div aria-hidden inert className="search-face absolute top-0 left-0 z-1 max-sm:hidden">
                {face}
              </div>
            )}
            {/* Its ground, line and shadow are a layer of their own, so they stay whole while the rest is cut to size. */}
            <div aria-hidden className="search-shell absolute top-0 left-0 size-full rounded-3xl bg-surface shadow-[inset_0_0_0_1px_var(--line-strong),var(--elev-pop)] max-sm:hidden" />
            {/* On a phone it is as tall as the whole window, so the page never shows while the keyboard comes or goes. */}
            <div aria-hidden className="search-ground absolute inset-x-0 top-0 h-lvh bg-surface sm:hidden" />
            <DialogPrimitive.Title className="sr-only">{scopeOf(scope).label}</DialogPrimitive.Title>
            <div className="search-inside relative flex min-h-0 flex-1 flex-col sm:flex-none sm:overflow-clip sm:rounded-3xl">
              <Body {...props} onHand={(then) => void (handed.current = then)} />
            </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

/* It is made again each time the search opens, so it starts with nothing picked. */
function Body({ open, entered, scope: home = "all", onOpenChange, query, onQueryChange, onHand }: Props & { onHand: (then: (() => void) | undefined) => void }) {
  const id = useId();
  /** Someone went on from a place of its own to all of Plain. */
  const [everywhere, setEverywhere] = useState(false);
  const scope = everywhere ? SEARCH_ALL : scopeOf(home);
  const { entries, failed, want } = useEntries(scope.load);
  const recent = useSyncExternalStore(subscribeRecent, getRecent, getServerRecent);
  const { mode, setMode } = useLook();
  const small = usePhone();
  /* On a phone the list behind can't be seen, so it doesn't follow. The field above it is the one that narrows it. */
  const page = useListPage();
  const list = small ? null : page;
  const [section, setSection] = useState<SectionId>();
  /** The option the arrows are on. Undefined is where a new list starts. */
  const [picked, setPicked] = useState<string>();
  const [most, setMost] = useState(PAGE);
  /* Opened again before it was gone, it starts over as well. */
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    if (open) {
      setEverywhere(false);
      setSection(undefined);
      setPicked(undefined);
      setMost(PAGE);
    }
  }
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const filters = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  /* Enter can come before the list. The best one then opens as soon as it is there, with the
     keys that were held, unless more is typed, the search is closed or the list fails. */
  const early = useRef<Held | undefined>(undefined);
  const options = useRef<HTMLDivElement>(null);

  usePull(open, panel, () => onOpenChange(false));
  useEffect(want, [want]);
  useEffect(() => (entries ? readAhead(entries) : undefined), [entries]);
  /* Every icon has its name and its place from the start, so nothing moves when its drawing comes. */
  const shapes = useIconShapes(Boolean(entries) && (scope === SEARCH_ALL || Boolean(scope.flat)), query);

  const typed = query.trim() !== "";
  const found = useMemo(() => find(entries ?? [], query, scope.docs), [entries, query, scope]);
  /* What people looked for and we don't have, once they stopped typing. */
  const missed = entries && typed && !found.hits.length ? query.trim() : "";
  useEffect(() => {
    if (!missed) return;
    const timer = setTimeout(() => note("search empty", { words: missed }), 1500);
    return () => clearTimeout(timer);
  }, [missed]);
  const more = useMemo(() => {
    const only = scope.sections.find((one) => one.id === section);
    const result = scope.beyond && find(scope.beyond, query);
    /* Only what has the words as they were typed. A guess at another word says nothing about what Pro has. */
    return !result || result.fixed || result.loose ? 0 : result.hits.filter((one) => !only?.has || only.has(one.entry)).length;
  }, [scope, query, section]);
  /* A list page follows along, a moment after the last letter. */
  const settled = useRef(readListQuery());
  useEffect(() => {
    if (!list || settled.current === query) return;
    const timer = window.setTimeout(() => {
      if (settled.current === query) return;
      settled.current = query;
      writeListQuery(query);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [list, query]);
  /* Closing in that moment must not lose the last letters. */
  const last = useRef(query);
  useEffect(() => void (last.current = query), [query]);
  useEffect(() => () => void (list && settled.current !== last.current && writeListQuery(last.current)), [list]);

  /* A phone's keyboard covers the page without making it smaller, so the panel would end under it. */
  useEffect(() => {
    const view = window.visualViewport;
    const whole = box.current?.closest<HTMLElement>("[data-search]");
    if (!view || !whole) return;
    const fit = () => {
      whole.style.setProperty("--seen", `${view.height}px`);
      whole.style.setProperty("--above", `${view.offsetTop}px`);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);

  /* It is as tall as what is in it, up to a point, and glides there (app/search.css). */
  useLayoutEffect(() => {
    const fit = () => card.current?.style.setProperty("--fit", `${(filters.current?.offsetHeight ?? 0) + (inside.current?.offsetHeight ?? 0)}px`);
    fit();
    /* It opens at its own height. The browser has to see that one before the glide is on, or it opens tall and shrinks. */
    if (card.current?.offsetHeight) card.current.dataset.fitted = "";
    const seen = new ResizeObserver(fit);
    for (const part of [filters.current, inside.current]) if (part) seen.observe(part);
    return () => seen.disconnect();
  }, []);

  const change = (next: string) => {
    early.current = undefined;
    /* The filters go with the words. */
    if (!next.trim()) setSection(undefined);
    onQueryChange(next);
    setPicked(undefined);
    setMost(PAGE);
    panel.current?.scrollTo({ top: 0 });
  };
  const show = (next?: SectionId) => {
    setSection(next);
    setPicked(undefined);
    setMost(PAGE);
    panel.current?.scrollTo({ top: 0 });
    /* On a phone the field would bring the keyboard back over what was just asked for. */
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
  };

  /** Goes on with the same words, in everything or back in the place it was opened in. */
  const goTo = (all: boolean) => {
    setEverywhere(all);
    show(undefined);
  };

  /* The filter that is on can be past the edge of a phone. */
  useEffect(() => {
    if (small) filters.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [small, section]);

  /* The numbers on the filters: everything, or what matches. */
  const counts = useMemo(() => {
    const all = Object.fromEntries(scope.sections.map(({ id }) => [id, 0])) as Record<SectionId, number>;
    for (const entry of typed ? found.hits.map((one) => one.entry) : (entries ?? [])) {
      if (entry.kind === "set" && !typed) continue;
      if (scope.flat) for (const one of scope.sections) all[one.id] += Number(one.has!(entry));
      else all[sectionOf(entry.kind, scope.sections)]++;
    }
    return all;
  }, [entries, found, scope, typed]);

  type Shown = { key: string; label: string; layout: Look; hits: Hit[]; /** All of them, when some are left out. */ of?: number; more?: SectionId };
  const groups: Shown[] = useMemo(() => {
    if (!entries) return [];
    if (scope.flat && (typed || section)) {
      const only = scope.sections.find((one) => one.id === section);
      const hits = (typed ? found.hits : entries.map(hit)).filter((one) => !only || only.has!(one.entry));
      return hits.length ? [{ key: "found", label: only?.label ?? scope.all, layout: "icons", hits }] : [];
    }
    if (typed || section) {
      /* What anyone can use comes first. A heading in a page is only for a search. */
      const hits = typed ? found.hits : entries.filter((entry) => !entry.href.includes("#")).sort((a, b) => Number(!!a.pro) - Number(!!b.pro)).map(hit);
      const all = grouped(hits, scope.sections, scope.last).filter((group) => !section || group.id === section);
      /* What was most likely meant can be in the group that stays last, so the ones over it are short. */
      const under = typed && all.length > 1 && all.at(-1)!.id === scope.last && all.at(-1)!.hits[0] === found.hits[0];
      return all.map((group, at) => {
        const layout = layoutOf(group.id, Boolean(section));
        const first = section ? Infinity : under && group.id !== scope.last ? 2 : (FIRST[layout as keyof typeof FIRST] ?? FIRST.rows)[at ? 1 : 0];
        const cut = group.hits.length > first;
        return { key: group.id, label: group.label, layout, hits: cut ? group.hits.slice(0, first) : group.hits, of: cut ? group.hits.length : undefined, more: cut ? group.id : undefined };
      });
    }
    const at = new Map(entries.map((entry) => [entry.href, entry]));
    /* What was looked at last takes the place of where to start. */
    const viewed = scope.viewed ? recent.flatMap((one) => at.get(one) ?? []).slice(0, LATELY) : [];
    if (viewed.length) return [{ key: VIEWED, label: "Recently viewed", layout: "cards", hits: viewed.map(hit) }];
    return [{ key: "start", label: scope.start.label, layout: scope.start.look, hits: scope.start.hrefs.flatMap((href) => at.get(href) ?? []).map(hit) }];
  }, [entries, found, recent, scope, section, typed]);

  /* The picture at phone size, and of a group the one of the screen on its cover. A state has a picture of its own. */
  const phoneOf = ({ entry, view }: Hit) => {
    if (view?.thumb) return;
    const { pictures, mode: only } = entry.kind === "set" ? (entries?.find((one) => one.href === `/screens/${entry.thumb?.name}`) ?? entry) : entry;
    return (!only && mode === "dark" && pictures?.phoneDark) || pictures?.phone;
  };

  /* A page without a picture at phone size takes the whole row, as in the lists. */
  const isWide = (one: Hit) => ["screen", "flow", "block"].includes(one.entry.kind) && !phoneOf(one);

  /* Words need no list, so they are there from the first moment. */
  const words = useMemo(() => {
    if (typed || section) return [];
    const before = recent.flatMap((one) => (one.startsWith("?") ? one.slice(1) : [])).slice(0, LATELY);
    /* A phone has room for one of the two. */
    return [
      { key: "recent", label: "Recent searches", words: before },
      { key: "ideas", label: "Suggestions", words: small && before.length ? [] : scope.words.filter((one) => !before.some((other) => other.toLowerCase() === one.toLowerCase())) },
    ].filter((group) => group.words.length);
  }, [recent, scope, section, small, typed]);
  /* A filter is only worth its place when there is something to leave out. */
  const kinds = typed && entries ? scope.sections.filter(({ id }) => counts[id] > 0 || id === section) : [];

  const total = section ? counts[section] : found.hits.length;
  /* A list that is filtered or flat grows as its end comes near. */
  const long = Boolean(section || scope.flat);
  /* "dark" is also something to do. */
  const asked = wordsOf(query);
  const switches = LIGHT_MODE && Boolean(entries) && scope === SEARCH_ALL && !section && asked.length > 0 && asked.every((word) => word.length > 2 && ["light", "dark", "mode", "theme", "switch"].some((one) => one.startsWith(word)));
  const wider = Boolean(entries) && scope !== SEARCH_ALL && typed && (total <= LITTLE || Boolean(found.loose));
  /* The best one is on top, or in the group that stays last. */
  const top = groups.find((group) => group.hits[0] === found.hits[0]) ?? groups[0];
  const first = top?.hits[0];
  const optionId = (key: string, href: string) => `${id}-${key}-${href}`;
  /* With words typed, Enter opens the best one. Before that nothing is picked, so it does nothing. */
  const active = picked ?? (typed && first ? optionId(top.key, hrefOf(first)) : typed && switches ? `${id}-mode` : wider ? `${id}-wider` : undefined);
  const onPage = list && typed ? found.hits.filter((one) => isOnList(list, one.entry) && isShown(one.entry)).length : 0;

  const move = (next: HTMLElement | undefined) => {
    if (!next) return;
    setPicked(next.id);
    next.scrollIntoView({ block: "nearest" });
  };

  useEffect(() => {
    if (entered) early.current = { metaKey: false, ctrlKey: false, shiftKey: false };
  }, [entered]);
  useEffect(() => {
    if (!open || failed) early.current = undefined;
    if (!entries || !early.current) return;
    const held = early.current;
    early.current = undefined;
    if (active) press(document.getElementById(active), held);
  }, [open, entered, failed, entries, active]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const all = [...(options.current?.querySelectorAll<HTMLElement>("[role=option]:not([data-clear])") ?? [])].filter((one) => one.offsetParent);
    const at = all.findIndex((one) => one.id === active);
    const now = all[at];
    if (e.key === "Enter") {
      e.preventDefault();
      /* It takes a moment to close, and hears the keys until then. */
      if (!open) return;
      const held = { metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey };
      early.current = typed && !entries ? held : undefined;
      press(now, held);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!now) return move(e.key === "ArrowDown" ? all[0] : undefined);
      move(nextRow(all, now, e.key === "ArrowDown" ? 1 : -1));
      /* The filters above the first row come back into view. */
      if (e.key === "ArrowUp" && !nextRow(all, now, -1)) panel.current?.scrollTo({ top: 0 });
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      /* At the end of the words they walk along the pictures. Inside the words they move the caret. */
      const { selectionStart, selectionEnd, value } = e.currentTarget;
      if (!now || selectionStart !== value.length || selectionEnd !== value.length) return;
      const next = all[at + (e.key === "ArrowRight" ? 1 : -1)];
      if (!next && e.key === "ArrowLeft") return;
      e.preventDefault();
      move(next);
    }
  };

  const optionProps = (key: string) => ({
    id: key,
    role: "option",
    tabIndex: -1,
    "aria-selected": active === key,
    /* A pointer that rests while the list scrolls under it picks nothing. */
    onPointerMove: (e: React.PointerEvent) => e.pointerType === "mouse" && picked !== key && setPicked(key),
  });
  /* A click with a key held opens a tab or a window, and the search stays. */
  const onOpen = (e: React.MouseEvent, entry?: Entry) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (entry && scope.pick) {
      e.preventDefault();
      onHand(scope.pick(entry));
    }
    /* Before the link goes: a change of the address after it would call the new page off. */
    if (list) writeListQuery(query);
    settled.current = query;
    if (typed) addRecent(`?${found.fixed ?? query.trim()}`);
    onOpenChange(false);
  };
  const clear = (which: "words" | "pages") => {
    clearRecent(which);
    setPicked(undefined);
    input.current?.focus();
  };
  const clearProps = (which: "words" | "pages") => ({
    role: "option",
    "data-clear": "",
    tabIndex: 0,
    "aria-selected": false,
    onClick: () => clear(which),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      clear(which);
    },
    className: CLEAR,
  });
  const close = (then?: () => void) => {
    onHand(then);
    onOpenChange(false);
  };

  return (
    <IconShapes value={shapes}>
      {/* On a phone the button of the bar becomes this field, and closing is where the menu was. */}
      <div className="flex h-14 shrink-0 items-center gap-2 px-4 sm:contents">
      <div
        ref={box}
        className="search-field flex h-11 min-w-0 flex-1 shrink-0 items-center gap-2.5 rounded-pill border border-line-field bg-fill pr-1 pl-3.5 sm:h-14 sm:flex-none sm:gap-3 sm:rounded-none sm:border-0 sm:border-b sm:border-(--divide,var(--line)) sm:bg-transparent sm:pr-3 sm:pl-5"
        onMouseDown={(e) => {
          if (e.target === input.current || (e.target as HTMLElement).closest("button")) return;
          e.preventDefault();
          input.current?.focus();
        }}
      >
        <SearchIcon className="search-glass size-[18px] shrink-0 text-ink-2" />
        <input
          ref={input}
          role="combobox"
          aria-label={scope.label}
          aria-expanded
          aria-autocomplete="list"
          aria-controls={`${id}-list`}
          aria-activedescendant={active}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={scope.placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-3"
        />
        {query ? (
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full max-sm:after:absolute max-sm:after:-inset-1.5 max-sm:[&_svg]:size-4 max-sm:[&_svg]:rounded-full max-sm:[&_svg]:bg-ink-3 max-sm:[&_svg]:p-0.5 max-sm:[&_svg]:text-surface"
            aria-label="Clear the search"
            onClick={() => {
              change("");
              input.current?.focus();
            }}
          >
            <XIcon />
          </Button>
        ) : (
          <Kbd className="mr-2 max-sm:hidden">Esc</Kbd>
        )}
      </div>
        {/* A phone has no Escape key. */}
        <DialogPrimitive.Close asChild>
          <Button variant="ghost" size="icon" aria-label="Close" className={cn(BAR, "search-close size-9 rounded-full after:absolute after:-inset-1 sm:hidden")}>
            <XIcon />
          </Button>
        </DialogPrimitive.Close>
      </div>

      <div ref={card} className="search-card flex min-h-0 flex-1 flex-col sm:h-[min(var(--fit,var(--most)),var(--most),var(--seen,100dvh)-var(--to-top)-72px)] sm:flex-none">
        <div ref={filters} className="shrink-0">
          {(kinds.length > 1 || section) && (
            <div role="group" aria-label="Show only" className="flex gap-1 overflow-x-auto px-4 pt-3 [scrollbar-width:none] max-sm:pt-1.5">
              {[{ id: undefined, label: scope.all }, ...kinds].map(({ id: kind, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={section === kind}
                  onClick={() => show(kind)}
                  className={cn("flex h-7 shrink-0 items-center gap-1.5 rounded-pill px-2.5 text-[12.5px] whitespace-nowrap max-sm:h-10 max-sm:px-3.5 max-sm:text-[15px] text-ink-2 transition-colors hover:text-ink focus-ring-inset", section === kind && "bg-fill text-ink")}
                >
                  {label}
                  {kind && <span className="text-ink-3 tabular-nums">{counts[kind]}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          ref={panel}
          onScroll={(e) => {
            const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
            if (long && scrollHeight - scrollTop - clientHeight < 600 && groups.some((group) => group.hits.length > most)) setMost(most + PAGE);
          }}
          className="min-h-0 min-w-0 flex-auto overflow-y-auto overscroll-y-none"
        >
          <div ref={inside} className="p-2 pb-4 max-sm:pb-8 sm:px-3">
            {((typed && entries && total > 0 && (found.loose || found.fixed || onPage > 0)) || everywhere) && (
              <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 px-2 text-[13px] text-ink-2">
                <p>
                  {!typed || !entries || !total ? null : found.loose ? (
                    <>Nothing has all of these words. The closest:</>
                  ) : found.fixed ? (
                    <>
                      Showing results for <span className="text-ink">{found.fixed}</span>
                    </>
                  ) : null}
                </p>
                {everywhere && (
                  <button type="button" onClick={() => goTo(false)} className="rounded-sm text-ink transition-colors hover:text-ink-2 focus-ring">
                    {scopeOf(home).back}
                  </button>
                )}
                {onPage > 0 && (
                  <button type="button" onClick={() => onOpenChange(false)} className="rounded-sm text-ink transition-colors hover:text-ink-2 focus-ring">
                    Show {onPage} on the page
                  </button>
                )}
              </div>
            )}
            <p role="status" className="sr-only">
              {typed && entries && `${total ? `${total} ${total === 1 ? "match" : "matches"}${found.fixed ? ` for ${found.fixed}` : ""}` : "No matches"}${more ? `. ${more} more in Plain Pro` : ""}`}
            </p>

            {!entries && (failed ? <Failed again={want} /> : typed && <Waiting look="rows" />)}
            {entries && total === 0 && typed && !switches && (
              <div className={cn("px-2 py-8 text-center", wider ? "sm:py-10" : "sm:py-16")}>
                <p className="text-[15px] wrap-anywhere max-sm:text-[17px] max-sm:font-medium">{scope.nothing ?? "Nothing fits"} “{query.trim()}”{section && found.hits.length ? " here" : ""}.</p>
                {section && found.hits.length ? (
                  <Button variant="secondary" size="sm" className="mt-3 max-sm:h-10 max-sm:px-4 max-sm:text-[15px]" onClick={() => show(undefined)}>
                    Look everywhere
                  </Button>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-ink-2 max-sm:mt-4 max-sm:gap-2 max-sm:text-[15px]">
                    {found.ideas?.length ? "Did you mean" : "Try"}
                    {(found.ideas?.length ? found.ideas : scope.ideas).map((idea) => (
                      <Button
                        key={idea}
                        variant="secondary"
                        size="sm"
                        className="max-sm:h-10 max-sm:px-4 max-sm:text-[15px]"
                        onClick={() => {
                          setSection(undefined);
                          change(idea);
                          input.current?.focus();
                        }}
                      >
                        {idea}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}

              {/* A press keeps the focus, and with it the keys, in the field. */}
              <div ref={options} id={`${id}-list`} role="listbox" aria-label="Results" onMouseDown={(e) => e.preventDefault()}>
                {words.map(({ key, label, words: all }, at) => (
                  <div key={key} role="group" aria-label={label} className={cn("relative", at > 0 && "mt-3")}>
                    <p aria-hidden className={cn(HEADING, key === "ideas" && "max-sm:sr-only")}>
                      {label}
                    </p>
                    <div role="presentation" className={LAYOUT.words}>
                      {all.map((one) => (
                        <div key={one} {...optionProps(optionId(key, one))} onClick={() => (change(one), window.matchMedia("(pointer: coarse)").matches && input.current?.blur())} className={WORD}>
                          {key === "recent" && <SearchIcon play="none" className="size-3.5 shrink-0 text-ink-2" />}
                          <span className="truncate">{one}</span>
                        </div>
                      ))}
                    </div>
                    {key === "recent" && (
                      <div {...clearProps("words")}>
                        Clear<span className="sr-only"> recent searches</span>
                      </div>
                    )}
                  </div>
                ))}
                {!entries && !failed && !typed && (
                  <div className={cn(words.length > 0 && "mt-3")}>
                    <Waiting look={scope.start.look} />
                  </div>
                )}
                {groups.map((group, at) => (
                  <div key={group.key} role="group" aria-label={group.label} className={cn("relative", at > 0 ? "mt-2 max-sm:mt-4" : words.length > 0 && "mt-3 max-sm:mt-5")}>
                    <p aria-hidden className={cn(HEADING, section && "max-sm:hidden")}>
                      {group.label}
                    </p>
                    <div role="presentation" className={cn(LAYOUT[group.layout], CROPPED.includes(group.layout) && "max-sm:grid-flow-dense")}>
                      {group.hits.slice(0, long ? most : undefined).map((one) => (
                        <Link
                          key={hrefOf(one)}
                          href={hrefOf(one)}
                          prefetch={false}
                          onClick={(e) => onOpen(e, one.entry)}
                          {...optionProps(optionId(group.key, hrefOf(one)))}
                          className={cn(OPTION, "block", CROPPED.includes(group.layout) && "max-sm:pointer-coarse:aria-selected:bg-transparent", CROPPED.includes(group.layout) && isWide(one) && "max-sm:col-span-2")}
                        >
                          <Result hit={one} small={small} tall={!isWide(one)} phone={small ? phoneOf(one) : undefined} layout={group.layout} query={typed ? (found.fixed ?? query) : ""} />
                        </Link>
                      ))}
                    </div>
                    {group.more && (
                      <div {...optionProps(`${id}-${group.key}-more`)} onClick={() => show(group.more)} className={ASIDE}>
                        Show all {group.of}
                        <span className="sr-only"> {scope.sections.find((one) => one.id === group.more)!.noun}</span>
                      </div>
                    )}
                    {group.key === VIEWED && (
                      <div {...clearProps("pages")}>
                        Clear<span className="sr-only"> recently viewed</span>
                      </div>
                    )}
                  </div>
                ))}
                {wider && (
                  <div {...optionProps(`${id}-wider`)} onClick={() => goTo(true)} className={cn(OPTION, "mt-2 flex h-11 cursor-pointer items-center gap-3 px-3")}>
                    <SearchIcon play="none" className="size-4 shrink-0 text-ink-2" />
                    <span className="min-w-0 truncate">
                      Search all of Plain UI <span className="text-ink-2">for “{query.trim()}”</span>
                    </span>
                    <ArrowRightIcon play="none" className="ms-auto size-4 shrink-0 text-ink-2" />
                  </div>
                )}
                {switches && (
                  <div
                    {...optionProps(`${id}-mode`)}
                    onClick={() => {
                      setMode(mode === "dark" ? "light" : "dark");
                      onOpenChange(false);
                    }}
                    className={cn(OPTION, "mt-2 flex h-11 cursor-pointer items-center gap-3 px-3 [&_svg]:size-4 [&_svg]:text-ink-2")}
                  >
                    {mode === "dark" ? <SunIcon /> : <MoonIcon />}
                    Switch to {mode === "dark" ? "light" : "dark"} mode
                  </div>
                )}
              </div>
          </div>
        </div>
        {scope.foot && <div className="shrink-0 border-t border-line">{scope.foot(more, close)}</div>}
      </div>
    </IconShapes>
  );
}

/** The keys that were held with Enter. With ⌘ or Ctrl the browser opens a link in a new tab. */
type Held = { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean };
const press = (option: HTMLElement | null | undefined, held: Held) => option?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...held }));

/** The option in the next or the previous row that is nearest across. */
function nextRow(all: HTMLElement[], now: HTMLElement, way: 1 | -1) {
  const here = now.getBoundingClientRect();
  const middle = here.left + here.width / 2;
  const rows = all.flatMap((one) => {
    const there = one.getBoundingClientRect();
    const down = (way > 0 ? there.top - here.bottom : here.top - there.bottom) + 1;
    return down >= 0 && one !== now ? [{ one, top: there.top, across: there.left > middle ? there.left - middle : middle > there.right ? middle - there.right : 0 }] : [];
  });
  if (!rows.length) return undefined;
  const top = way > 0 ? Math.min(...rows.map((row) => row.top)) : Math.max(...rows.map((row) => row.top));
  return rows.filter((row) => Math.abs(row.top - top) < 4).sort((a, b) => a.across - b.across)[0].one;
}

function Result({ hit: { entry, view }, layout, query, small, tall, phone }: { hit: Hit; layout: Look; query: string; small: boolean; /** Its picture stands on a phone. */ tall: boolean; phone?: Picture }) {
  /* A heading in a page of the docs says which page. */
  const inPage = entry.href.includes("#");
  const Icon = inPage ? HashIcon : BookOpenIcon;
  const thumb = view?.thumb ?? entry.thumb;
  const picture = phone ? (
    /* A small AVIF file already. */
    // eslint-disable-next-line @next/next/no-img-element
    <img src={phone.src} width={phone.width} height={phone.height} alt="" loading="lazy" decoding="async" draggable={false} className="block size-full object-cover object-top" />
  ) : thumb ? <Thumb {...thumb} /> : entry.kind === "icon" ? <span className="grid size-full place-items-center"><Shapes entry={entry} className="size-6" /></span> : <Icon play="none" className="m-auto h-full w-4 text-ink-2" />;
  /* What was asked for says more than where it comes from. */
  const note = view ? (view.thumb ? view.label : `Includes: ${view.label}`) : entry.from;
  const told = view || (entry.pro && entry.from) || entry.kind === "flow" || inPage;
  const kind = note || (entry.kind === "set" ? "Group of screens" : entry.kind === "product" ? "Whole product" : entry.kind === "icon" ? "Icon" : "");
  if (layout === "rows" && small)
    return (
      <span className="flex h-18 items-center gap-3.5 px-2">
        <span className="block size-14 shrink-0 overflow-hidden rounded-xl border border-line bg-page">{picture}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-medium">{entry.title}</span>{" "}
          <span aria-hidden={!told} className="block truncate text-[14px] text-ink-2">
            {kind}
          </span>
        </span>
        {entry.pro && <ProBadge small />}
      </span>
    );
  if (layout === "rows")
    return (
      <span className="flex h-12 items-center gap-3 px-2">
        <span className="block h-8 w-[51px] shrink-0 overflow-hidden rounded-md border border-line bg-page">{picture}</span>
        <span className="min-w-0 max-w-[70%] truncate font-medium">{entry.title}</span>
        <span aria-hidden={!told} className="min-w-0 flex-1 truncate text-[13px] text-ink-2">
          {kind}
        </span>
        {entry.pro && <ProBadge small />}
      </span>
    );
  if (layout === "cards")
    return (
      <span className="block p-2">
        <span className={cn("block aspect-[1.5] overflow-hidden rounded-lg border border-line bg-page max-sm:rounded-xl", tall && "max-sm:aspect-[4/5]")}>{picture}</span>
        <span className="mt-2 flex items-center gap-1.5">
          <span className="truncate text-[13px] max-sm:text-[15px]">{entry.title}</span>
          {entry.pro && <ProBadge small />}
        </span>
      </span>
    );
  if (layout === "pages" || layout === "guides")
    return (
      <span className="flex items-start gap-3 px-2 py-2 max-sm:py-2.5">
        <Icon play="none" className="mt-0.5 size-4 shrink-0 text-ink-2" />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-medium max-sm:text-[16px]">{entry.title}</span>
            {inPage && <span className="shrink-0 text-[12.5px] text-ink-2">{entry.from}</span>}
          </span>
          <span aria-hidden className="block truncate text-[13px] text-ink-2 max-sm:text-[14px]">
            {query && entry.body?.length ? passage(entry, query).map(({ text, hit }, n) => (hit ? <span key={n} className="font-medium text-ink">{text}</span> : text)) : entry.text}
          </span>
        </span>
      </span>
    );
  if (layout === "icons")
    return (
      <span className="relative grid justify-items-center gap-2.5 px-1.5 pt-4 pb-3">
        <Shapes entry={entry} className="size-6" />
        <span className="w-full truncate text-center text-[12.5px] text-ink-2">{entry.title}</span>
        {entry.pro && <ProBadge small className="absolute end-1 top-1.5 my-0" />}
      </span>
    );
  return (
    <span className="block p-2">
      <span className={cn("block aspect-[1.6] overflow-hidden rounded-lg border border-line bg-page max-sm:rounded-xl", tall && "max-sm:aspect-[4/5]")}>{picture}</span>
      <span className="mt-2 flex items-center gap-1.5 px-0.5">
        <span className="truncate text-[13.5px] font-medium max-sm:text-[15px]">{entry.title}</span>
        {entry.pro && <ProBadge small />}
      </span>
      <span aria-hidden={!told} className="block h-[18px] truncate px-0.5 text-[12.5px] text-ink-2 max-sm:h-5 max-sm:text-[14px]">
        {kind}
      </span>
    </span>
  );
}

const Shapes = ({ entry, className }: { entry: Entry; className?: string }) => {
  const shapes = useContext(IconShapes)[entry.href] ?? "";
  if (entry.sheet) return <ProIconSmall sheet={entry.sheet} className={className} />;
  /* The shapes are our own, written by lib/icon-svg.ts when the site is built. */
  return <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" className={className} dangerouslySetInnerHTML={{ __html: shapes }} />;
};

/** The place of what comes, so nothing jumps when it does. */
const Waiting = ({ look }: { look: "rows" | "cards" | "guides" }) => (
  <div role="status">
    <span className="sr-only">Loading</span>
    <div aria-hidden className={cn("pt-9", LAYOUT[look])}>
      {Array.from({ length: look === "cards" ? LATELY : 6 }, (_, n) =>
        look === "cards" ? (
          <div key={n} className="p-2">
            <div className="aspect-[1.5] rounded-lg bg-fill max-sm:aspect-[4/5] max-sm:rounded-xl" />
            <div className="mt-2 h-5" />
          </div>
        ) : (
          <div key={n} className={cn("px-2 py-2", look === "rows" ? "h-12 max-sm:h-18" : "h-[56.5px]")}>
            <div className="h-full rounded-lg bg-fill" />
          </div>
        ),
      )}
    </div>
  </div>
);

const Failed = ({ again }: { again: () => void }) => (
  <p className="flex items-center justify-center gap-3 py-10 text-ink-2">
    The list did not load.
    <Button size="sm" variant="secondary" onClick={again}>
      Try again
    </Button>
  </p>
);
