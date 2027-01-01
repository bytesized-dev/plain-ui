"use client";

import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { usePathname } from "next/navigation";

import { warm } from "@/components/site/live-frames";
import { useLook } from "@/components/site/look";
import { whenQuiet } from "@/components/site/quiet";
import type { ItemData, ItemKind } from "@/lib/item-data";
import type { ListItem } from "@/lib/list-item";
import { partScale } from "@/lib/page-size";
import { CONTENT_ID } from "@/lib/site";

import { BAR, BOX, THING, grow } from "./grow";
import type { ItemView, ViewItem } from "./item-view";

/* The view comes in a file of its own once the list has nothing left to do, or when someone gets near a card. A press before that waits for it. */
let here: typeof ItemView | undefined;
let coming: Promise<typeof ItemView | undefined> | undefined;
const bring = () =>
  (coming ??= import("./item-view").then(
    (file) => (here = file.ItemView),
    () => (coming = undefined),
  ));
/** What only the list of one kind needs, so the others don't carry it: files a card can't grow without, and what to load before a press. */
export type OwnParts = { here: () => unknown; bring: () => Promise<unknown>; near: (one: ViewItem) => void };

/* What was asked for, by address. It outlives the page. */
const asking = new Map<string, Promise<unknown>>();
function asked(address: string) {
  let answer = asking.get(address);
  if (!answer) {
    answer = fetch(address).then((response) => (response.ok ? response.json() : Promise.reject(new Error(`${address} answered ${response.status}`))));
    asking.set(address, answer);
    answer.catch(() => asking.delete(address));
  }
  return answer;
}
/* A part of a product has its product in its name. All of one product come together. */
const isPart = (name: string) => name.includes("/");
const ask = async (kind: ItemKind, name: string): Promise<ItemData> => {
  if (!isPart(name)) return asked(`/api/items/${kind}/${name}`) as Promise<ItemData>;
  const [product, slug] = name.split("/");
  return ((await asked(`/api/items/product/${product}`)) as Record<string, ItemData>)[slug];
};

/* How long someone rests on a card before its view is made ready. */
const REST = 60;

/* How many are left when a list that is still loading asks for more. */
const AHEAD = 12;

type Shown = { name: string; /** Ready and unseen, open, or on its way back into its card. */ is: "ready" | "open" | "leaving"; /** It has the live thing of its card, and needs none of its own. */ lent?: boolean; /** The picture on its card. */ picture?: string; /** It has grown to its place. */ there?: boolean };

/** The one that shows. A picture can be there for light and for dark. */
const thingIn = (card: HTMLElement | null) => [...(card?.querySelectorAll<HTMLElement>(THING) ?? [])].find((el) => el.getClientRects().length);

/** What the card shows, which the browser picked for its size. */
const pictureOf = (card: HTMLElement | null) => [...(card?.querySelectorAll("img") ?? [])].find((img) => img.complete && img.getClientRects().length)?.currentSrc;

/**
 * A list whose cards open in place. The card stays a link to its own page, which is what a new tab, a reload and
 * a search engine get. A press changes the address at once and grows the card into the same view as that page has.
 * Back, Escape and the arrow in it put it back into its card.
 */
export function ItemCards({ kind: usual = "screen", items, home, busy, total, onMore, onReach, visited: shared, own, className, children }: { /** What they are, where an item doesn't say it. */ kind?: ItemKind; /** What can be opened, in the order of the list. */ items: ListItem[]; /** The address of the list, when its items can come after the page. */ home?: string; /** They are not all here yet. */ busy?: boolean; /** How many there will be, when the list is still loading. */ total?: number; /** Someone gets near the last one that is here. */ onMore?: () => void; /** The arrows reach one whose card is not drawn yet. The list shows it, so there is a card to close into. */ onReach?: (name: string) => void; /** Addresses that were opened, where a page has more than one of these for the same things. */ visited?: Set<string>; own?: OwnParts; className?: string; children: React.ReactNode }) {
  const kindOf = useCallback((name: string) => items.find((one) => one.name === name)?.kind ?? usual, [items, usual]);
  const addressOf = useCallback((name: string) => (isPart(name) ? `/products/${name}` : `/${kindOf(name)}s/${name}`), [kindOf]);
  const path = usePathname();
  const [{ View }, setView] = useState(() => ({ View: own && !own.here() ? undefined : here }));
  const load = useCallback(async () => (await own?.bring().catch(() => {}), bring()), [own]);
  const need = useCallback(() => void load().then((View) => View && setView((now) => (now.View ? now : { View }))), [load]);
  useEffect(() => whenQuiet(need), [need]);
  const cards = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const opened = useRef<HTMLElement>(undefined);
  const [shown, setShown] = useState<Shown>();
  const [data, setData] = useState<Record<string, ItemData>>({});
  const [lost, setLost] = useState("");
  const found = shown && items.find(({ name }) => name === shown.name);
  /* It can leave the list while it is open, as something that is no longer saved. The view still needs it to close. */
  const [last, setLast] = useState(found);
  if (found && found.name !== last?.name) setLast(found);
  const item = found ?? (shown && last?.name === shown.name ? last : undefined);
  const kind = item?.kind ?? usual;
  /* The live thing of a card, while it is in the view. It is the same one, so what someone typed in it stays. */
  const lent = useRef<{ name: string; node: HTMLElement; home: HTMLElement; scale: number }>(undefined);
  /* Someone asked to close it, and the address is on its way back. */
  const closing = useRef(false);
  /* Where someone left it to, since it was opened. */
  const came = useRef("");
  /* Where in the list the open one is. */
  const was = useRef(0);
  const moving = useRef<ReturnType<typeof grow>>(undefined);
  /* The box of the card is empty while what was in it is in the view. */
  const empty = useRef<HTMLElement>(undefined);
  const fill = useCallback((box?: HTMLElement | null) => {
    if (empty.current) empty.current.style.visibility = empty.current.style.opacity = "";
    empty.current = box ?? undefined;
    /* Safari's engine can stop for good when a film that plays is hidden with visibility. */
    if (box) box.style[box.querySelector("video") ? "opacity" : "visibility"] = box.querySelector("video") ? "0" : "hidden";
  }, []);

  const cardOf = useCallback((name: string) => cards.current?.querySelector<HTMLElement>(`[data-item="${name}"]`) ?? null, []);
  const reach = useCallback(
    (name: string) => {
      if (!cardOf(name)) flushSync(() => onReach?.(name));
      return cardOf(name);
    },
    [cardOf, onReach],
  );
  const want = useCallback(
    (name: string) => {
      setLost((now) => (now === name ? "" : now));
      void ask(kindOf(name), name).then(
        (answer) => setData((now) => (now[name] ? now : { ...now, [name]: answer })),
        () => setLost(name),
      );
    },
    [kindOf],
  );

  /* How large a part of the live demos is in its card, next to in the view. The card is a picture of it alone, or has it with room around it (live-part.tsx). */
  const sizeOf = useCallback((name: string) => items.find((one) => one.name === name)?.size, [items]);
  const shrunk = useCallback(
    (name: string, rect: DOMRect, el: HTMLElement, alone: boolean) => {
      const size = sizeOf(name);
      const there = el.querySelector("[data-item-cover]")?.clientWidth;
      if (!size || !there) return;
      return (alone ? rect.width : size.width * partScale(size, rect)) / there;
    },
    [sizeOf],
  );

  const giveBack = useCallback(() => {
    if (!lent.current) return;
    const { node, home } = lent.current;
    home.append(node);
    home.style.minHeight = "";
    lent.current = undefined;
  }, []);

  /* What runs in the live demos is not on its card, only a picture of it. */
  const isAway = useCallback((name: string) => items.some((one) => one.name === name && (one.pro || one.of)), [items]);
  /** Its card has the thing itself. */
  const lends = useCallback((name: string) => !items.some((one) => one.name === name && one.own) && (kindOf(name) === "skill" || (kindOf(name) === "component" && !isAway(name))), [kindOf, isAway, items]);
  /** Moves the live thing of the card into the view, which has just been drawn for it. */
  const lend = useCallback((name: string, el: HTMLElement, thing?: HTMLElement | null) => {
    const slot = el.querySelector<HTMLElement>("[data-item-slot]");
    /* Only a component and a skill have such a place. */
    if (!slot || !thing) return;
    const { width } = thing.getBoundingClientRect();
    const from = thing.parentElement!;
    from.style.minHeight = `${from.offsetHeight}px`;
    /* As wide as it is laid out there, also where its card draws it smaller. */
    slot.style.setProperty("--card-thing", `${thing.offsetWidth}px`);
    slot.append(thing);
    const scale = width / (thing.getBoundingClientRect().width || width);
    lent.current = { name, node: thing, home: from, scale };
    return scale;
  }, []);

  const open = useCallback(
    (name: string) => {
      closing.current = false;
      came.current = "";
      moving.current?.stop();
      giveBack();
      const card = reach(name);
      const box = card?.querySelector<HTMLElement>(BOX);
      /* The card of a block has no thing of its own. Its part is in the middle of its box. */
      const thing = thingIn(card) ?? (sizeOf(name) && box ? box : undefined);
      const rect = thing?.getBoundingClientRect();
      flushSync(() => setShown({ name, is: "open", lent: lends(name) && !!thing, picture: pictureOf(card) }));
      const el = view.current;
      if (!el) return;
      opened.current = el;
      el.scrollTo(0, 0);
      const scale = lend(name, el, thing) ?? (rect && shrunk(name, rect, el, thing!.matches("img")));
      const motion = grow(el, { box, thing: rect && { rect, scale, fills: !sizeOf(name) && thing === box } });
      moving.current = motion;
      fill(box);
      el.focus({ preventScroll: true });
      void motion.done.then((whole) => {
        /* A close can start in the very frame this one ends, and then the end of this one must not stop that. */
        if (!whole || moving.current !== motion) return;
        motion.stop();
        moving.current = undefined;
        setShown((now) => now && { ...now, there: true });
      });
    },
    [reach, lends, giveBack, lend, fill, sizeOf, shrunk],
  );

  const close = useCallback(
    (name: string) => {
      const el = view.current;
      if (!el) return setShown(undefined);
      moving.current?.stop();
      const mine = lent.current?.name === name ? lent.current : undefined;
      /* At once, because what goes back is measured below. */
      flushSync(() => setShown({ name, is: "leaving", lent: !!mine, picture: pictureOf(cardOf(name)) }));
      const card = cardOf(name);
      const box = card?.querySelector<HTMLElement>(BOX);
      /* The arrows can lead to a card further down. Someone who went on to another place of the list since stays there. */
      const at = box?.getBoundingClientRect();
      if (box && at && came.current === window.location.href && (at.bottom < 80 || at.top > innerHeight - 40)) box.scrollIntoView({ block: "center", behavior: "instant" });
      fill(box);
      const thing = mine ? mine.home : (thingIn(card) ?? (sizeOf(name) && box ? box : undefined));
      /* It leaves from where someone sees it. Only from further down it goes up to it first. */
      const last = el.querySelector("[data-item-stage]")!.getBoundingClientRect();
      if (last.bottom < innerHeight / 3) el.scrollTo(0, 0);
      const rect = thing?.getBoundingClientRect();
      const motion = grow(el, { box, thing: rect && { rect, scale: mine ? mine.scale : shrunk(name, rect, el, thing!.matches("img")), fills: !sizeOf(name) && thing === box }, out: true });
      moving.current = motion;
      void motion.done.then((whole) => {
        /* The same the other way around. */
        if (!whole || moving.current !== motion) return;
        giveBack();
        fill();
        /* At once. Stopping the motion first would show the whole view again for a frame. */
        flushSync(() => setShown(undefined));
        motion.stop();
        moving.current = undefined;
        /* What left the list while it was open has no card, and in a window of another size its row can have fewer. Then the focus goes to the one before it. */
        const still = items.findIndex((one) => one.name === name);
        let at = still < 0 ? Math.min(was.current, items.length - 1) : still;
        while (at > 0 && !cardOf(items[at].name)) at--;
        cardOf(items[at]?.name)?.querySelector<HTMLElement>("a[data-item-link]")?.focus({ preventScroll: true });
      });
    },
    [cardOf, giveBack, fill, sizeOf, shrunk, items],
  );

  /* A link to a part of the page leads to an address with nothing from Next in it. A card opened from there writes over it, and Next then loads the whole page again on the way back. So it gets what the list came with. */
  useEffect(() => {
    let kept: unknown;
    const keep = () => {
      if (window.history.state?.__NA) kept = window.history.state;
      else if (kept) window.history.replaceState(kept, "", window.location.href);
    };
    keep();
    window.addEventListener("hashchange", keep);
    return () => window.removeEventListener("hashchange", keep);
  }, []);

  /* What was opened from this list, by address. */
  const [seen] = useState(() => new Set<string>());
  const visited = shared ?? seen;
  useEffect(() => {
    if (shown?.is === "open") visited.add(addressOf(shown.name));
  }, [shown, addressOf, visited]);

  /* Back, Forward and the end of a close all come through the address. */
  const follow = useEffectEvent((path: string) => {
    /* The page of a group is under the same address, and is a list too. */
    const name = items.find((one) => path === addressOf(one.name))?.name;
    /* The list was narrowed since, and has no card for it now. Then its page comes. */
    if (!name && visited.has(path)) return window.location.reload();
    if (name && !View) return need();
    if (name && shown?.is !== "open") {
      want(name);
      open(name);
    } else if (!name && shown?.is === "open") close(shown.name);
  });
  /* Next can draw the list anew at the address of something in it, after a long way back. Then its items may come later than the page. */
  const known = items.some((one) => path === addressOf(one.name));
  /* A moment later, because the view has to be drawn at once and an effect can't do that. */
  useEffect(() => {
    const soon = requestAnimationFrame(() => follow(window.location.pathname));
    return () => cancelAnimationFrame(soon);
  }, [path, View, known]);
  /* The list came and doesn't have it, so its page comes. */
  const astray = !!home && !busy && !known && path !== home;
  useEffect(() => {
    if (!astray) return;
    const soon = requestAnimationFrame(() => window.location.pathname === path && window.location.reload());
    return () => cancelAnimationFrame(soon);
  }, [astray, path]);
  /* A Back right after the press can come before React has heard of the new address, and then nothing changed for it. The browser scrolls the list to where it was before the next frame, so it closes after that. */
  useEffect(() => {
    let soon = 0;
    const moved = () => {
      came.current ||= window.location.href;
      cancelAnimationFrame(soon);
      soon = requestAnimationFrame(() => follow(window.location.pathname));
    };
    window.addEventListener("popstate", moved);
    return () => {
      cancelAnimationFrame(soon);
      window.removeEventListener("popstate", moved);
    };
  }, []);

  const out = shown?.is === "open";
  /* The address of the list. The sidebar stays on it while something is open, or it would change behind the view on its way. */
  const under = useRef(home);
  useEffect(() => {
    if (!home && !known) under.current = path;
  }, [path, home, known]);
  useLayoutEffect(() => {
    if (!out || !under.current) return;
    const say = () => window.dispatchEvent(new Event("plain:address"));
    const { dataset } = document.documentElement;
    dataset.over = under.current;
    say();
    return () => {
      delete dataset.over;
      say();
    };
  }, [out]);
  /* The page behind holds still, and the bar at the top makes room. */
  useLayoutEffect(() => {
    if (!out) return;
    const wide = document.body.clientWidth;
    document.documentElement.style.overflow = "hidden";
    /* Only what the page grew by. In the app shell the room for the scrollbar stays, and then it is nothing. */
    document.body.style.paddingRight = `${document.body.clientWidth - wide}px`;
    /* It fades in grow.ts, and this is how it stays. */
    const top = document.querySelector<HTMLElement>(BAR);
    if (top) {
      top.style.opacity = "0";
      top.inert = true;
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.paddingRight = "";
      if (top) {
        top.style.opacity = "";
        top.inert = false;
      }
    };
  }, [out]);
  /* The address is the one of the item, so the name of the tab is too, as a bookmark and the history keep them together. */
  const title = out && item ? item.of ? `${[item.title, data[item.name]?.part?.title].filter(Boolean).join(", ")} · Plain UI` : kind === "skill" ? `${item.title} skill for your agent · Plain UI` : `${item.title} ${kind} for React · Plain UI` : undefined;
  useEffect(() => {
    if (!title) return;
    const list = document.title;
    document.title = title;
    return () => {
      /* Another page has its own by now. */
      if (document.title === title) document.title = list;
    };
  }, [title]);
  /* Once it covers the page. A long list takes a moment to work out again, and that would hold back the first frame. */
  const covered = out && !!shown.there;
  useLayoutEffect(() => {
    if (!covered) return;
    const page = cards.current!.closest("main")!;
    const others = [page, page.parentElement!.querySelector("footer"), document.querySelector<HTMLElement>("[data-sidebar]"), document.querySelector<HTMLElement>(`a[href="#${CONTENT_ID}"]`)].filter((el) => el !== null);
    for (const el of others) el.inert = true;
    return () => {
      for (const el of others) el.inert = false;
    };
  }, [covered]);
  /* Whoever goes on to another page takes the view away with the list. */
  useLayoutEffect(
    () => () => {
      giveBack();
      fill();
      /* Next keeps a page that someone left, hidden. What is drawn outside of it would stay in sight. */
      if (opened.current) opened.current.style.display = "none";
      setShown(undefined);
    },
    [giveBack, fill],
  );

  const at = found ? items.indexOf(found) : -1;
  useEffect(() => {
    if (out && at >= 0) was.current = at;
  }, [out, at]);
  /* The next ones come before someone gets to the last that is here. */
  const ends = out && !!total && total > items.length && at > items.length - AHEAD;
  const more = useEffectEvent(() => onMore?.());
  useEffect(() => {
    if (ends) more();
  }, [ends, items.length]);
  /* Another one takes its place. It is not a step for the Back button, which closes it whatever was looked at. */
  const go = useCallback(
    (name: string) => {
      if (closing.current) return;
      moving.current?.stop();
      giveBack();
      fill();
      want(name);
      const card = reach(name);
      const thing = thingIn(card);
      flushSync(() => setShown({ name, is: "open", lent: lends(name) && !!thing, picture: pictureOf(card), there: true }));
      if (view.current) lend(name, view.current, thing);
      view.current?.scrollTo(0, 0);
      /* The style of an icon is in the address, and stays. */
      window.history.replaceState(null, "", addressOf(name) + window.location.search);
    },
    [reach, lends, giveBack, lend, fill, want, addressOf],
  );
  const step = useCallback((by: 1 | -1) => (items[at + by] ? go(items[at + by].name) : by > 0 && onMore?.()), [items, at, go, onMore]);
  const { mode } = useLook();
  /* A small picture is not of the shape of the part. The one that came with what is known about it is. */
  const drawn = useCallback((one: ListItem, picture?: string) => (one.small ? data[one.name]?.views?.[0].pictures?.[one.mode ?? mode ?? "light"]?.src : picture), [data, mode]);
  const peek = useCallback(
    (by: 1 | -1) => {
      const next = items[at + by];
      if (!next) return;
      const card = reach(next.name);
      const kind = next.kind ?? usual;
        return { name: next.name, title: next.title, picture: drawn(next, pictureOf(card)), demo: kind === "component" && !next.pro && !next.of && (!next.own || next.small), gradient: kind === "gradient" && !next.pro };
    },
    [items, at, reach, usual, drawn],
  );
  /* The ones on both sides are asked for early, so a swipe never brings in an empty page. */
  useEffect(() => {
    if (at < 0 || shown?.is !== "open" || !shown.there || !matchMedia("(max-width: 639px)").matches) return;
    const soon = requestAnimationFrame(() => {
      for (const next of [items[at - 1], items[at + 1]]) {
        if (!next) continue;
        want(next.name);
        for (const img of reach(next.name)?.querySelectorAll("img") ?? []) img.loading = "eager";
      }
    });
    return () => cancelAnimationFrame(soon);
  }, [shown, items, at, want, reach]);
  const follows = useCallback(
    (link: HTMLAnchorElement) => {
      const next = link.origin === window.location.origin && !link.target && !link.hash && items.find(({ name }) => link.pathname === addressOf(name));
      if (next) {
        go(next.name);
        view.current?.focus({ preventScroll: true });
      }
      return !!next;
    },
    [items, addressOf, go],
  );

  const back = useCallback(() => {
    /* A second press would leave the list too. */
    if (closing.current) return;
    closing.current = true;
    /* A live app can add its own history entries. Go back in the top window. */
    const nav = window.navigation;
    if (nav?.canGoBack) {
      const { committed, finished } = nav.back();
      /* Firefox stops both when Next writes to the history in the same moment, and still goes back. */
      committed?.catch(() => {});
      finished?.catch(() => { closing.current = false; });
    } else window.history.back();
  }, []);
  const names = useMemo(() => new Set(items.map(({ name }) => name)), [items]);
  const resting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cardAt = (e: React.SyntheticEvent) => {
    const name = (e.target as Element).closest?.<HTMLElement>("[data-item]")?.dataset.item;
    return name && names.has(name) && cards.current!.contains(e.target as Node) ? name : undefined;
  };
  const near = (e: React.SyntheticEvent) => {
    const name = cardAt(e);
    clearTimeout(resting.current);
    if (name) need();
    if (!name || shown?.is === "open" || shown?.is === "leaving") return;
    resting.current = setTimeout(() => {
      want(name);
      const one = items.find((one) => one.name === name)!;
      /* Where one in the live demos runs comes with what is known about it. */
      if (own) own.near(one);
      else if (one.pro || one.of)
        void ask(kindOf(name), name).then(
          ({ views }) => views && warm({ live: views[0].live, pro: true, part: !!(one.size || one.small), mode: one.mode ?? mode }),
          () => {},
        );
      else if (kindOf(name) === "screen") warm({ live: `/view/${name}`, mode: one.mode ?? mode });
      setShown((now) => (now && now.is !== "ready" ? now : { name, is: "ready", picture: pictureOf(cardOf(name)) }));
    }, REST);
  };

  return (
    <>
      <div
        ref={cards}
        data-item-cards
        className={className}
        onPointerOver={near}
        onFocus={near}
        onClickCapture={(e) => {
          const name = cardAt(e);
          const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-item-link]");
          if (!name || !link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          clearTimeout(resting.current);
          want(name);
          const { href } = link;
          if (View) open(name);
          /* It opens by the address once the view is here. If that does not come, its page does. */
          else void load().then((View) => (View ? setView({ View }) : window.location.assign(href)));
          /* A second press before the view is here takes the place of the first, or Back would not lead to the list. */
          window.history[items.some((one) => window.location.pathname === addressOf(one.name)) ? "replaceState" : "pushState"](null, "", href);
        }}
      >
        {children}
      </div>
      {View &&
        shown &&
        item &&
        createPortal(
          <View
            ref={view}
            kind={item.of ? "part" : kind}
            item={kind === "screen" || kind === "gradient" || item.pro || item.of ? { ...item, picture: drawn(item, shown.picture) } : item}
            data={data[item.name]}
            state={shown.is}
            lent={shown.lent}
            there={shown.there}
            onAgain={lost === item.name ? () => want(item.name) : undefined}
            onBack={back}
            place={at < 0 ? undefined : { at, count: Math.max(total ?? 0, items.length), onStep: step, peek }}
            onGo={follows}
          />,
          document.body,
        )}
    </>
  );
}
