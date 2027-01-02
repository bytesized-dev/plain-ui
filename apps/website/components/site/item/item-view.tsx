"use client";

import { Fragment, Suspense, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { flushSync } from "react-dom";

import { HowToGet } from "@/components/docs/how-to-get";
import { A, List, PropsTable } from "@/components/docs/page";
import { useOwnTab, useProClosed } from "@/components/docs/pro-open";
import { loadSource } from "@/components/docs/source";
import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { CheckIcon } from "@/components/icons/check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { ExpandIcon } from "@/components/icons/expand";
import { LinkIcon } from "@/components/icons/link";
import { MaximizeIcon } from "@/components/icons/maximize";
import { MinimizeIcon } from "@/components/icons/minimize";
import { PanelRightIcon } from "@/components/icons/panel-right";
import { SlidersIcon } from "@/components/icons/sliders";
import { SaveButton } from "@/components/site/account/save-button";
import { FilterMenu } from "@/components/site/filter-menu";
import { PILL } from "@/components/site/filter-row";
import { WIDTH } from "@/components/site/frame";
import type { DemoMenu } from "@/components/site/live-frames";
import { LogoTile } from "@/components/site/logo-tile";
import { MoreLater } from "@/components/site/more/more-later";
import { Seg, useLook } from "@/components/site/look";
import { gradientParts } from "@/components/site/gradients/ready-parts";
import { useOpened } from "@/components/site/opened";
import { ProBadge } from "@/components/site/pro-badge";
import { UnlockPro } from "@/components/site/unlock-pro";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import type { ItemData, ItemKind, ItemLine } from "@/lib/item-data";
import { later } from "@/lib/later";
import type { Density, Mode } from "@/lib/look";
import type { ProPiece } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { ItemFrame } from "./item-frame";
import { ItemMore } from "./item-more";
import { glide, useOptions } from "./use-options";
import { useSlide, type Beside } from "./use-slide";

const code = () => import("./item-code");
const CodeParts = later(code, () => <Skeleton className="h-12" />);
const demo = () => import("./item-demo");
const ItemDemo = later(demo, undefined, dynamic(demo));
const skill = () => import("./item-skill");
const ItemSkill = later(skill, undefined, dynamic(skill));
const stage = () => import("@/components/site/gradients/stage").then((m) => m.GradientStage);
/* The picture of its card holds the place, or the view would stay on the one before it until the file is here. */
// eslint-disable-next-line shadcn/no-inline-styles -- the picture is another one for each gradient
const LaterStage = later(stage, ({ small }) => <div data-item-thing className="size-full bg-fill" style={small ? { background: `center / cover url(${small})` } : undefined} />, dynamic(stage));
/** Drawn at once where a list has brought it, because the card grows into it. Its own page has it in the HTML. */
function GradientStage(props: React.ComponentProps<typeof LaterStage>) {
  const [Stage] = useState(() => gradientParts()?.Stage ?? LaterStage);
  return <Stage {...props} />;
}
const saves = () => import("@/components/site/gradients/stage").then((m) => m.GradientDownload);
const GradientDownload = later(saves, undefined, dynamic(saves));
const controls = () => import("@/components/site/gradients/controls").then((m) => m.GradientControls);
const LaterControls = later(controls, undefined, dynamic(controls));
function GradientControls(props: React.ComponentProps<typeof LaterControls>) {
  const [Controls] = useState(() => gradientParts()?.Controls ?? LaterControls);
  return <Controls {...props} />;
}
const copies = () => import("@/components/site/gradients/controls").then((m) => m.GradientCopies);
const GradientCopies = later(copies, undefined, dynamic(copies));
/** What the view needs at once, before the rest has come. */
export type ViewItem = {
  name: string;
  title: string;
  /** It comes with Plain Pro, so it has no code here. */
  pro?: boolean;
  /** For a screen: the mode it starts in, and the picture on its card. */
  mode?: Mode;
  picture?: string;
  /** Its card shows a picture of its own making, so the view draws the component itself. */
  own?: boolean;
  /** What it is of a whole product, which runs in the live demos. Its name starts with that product then. */
  of?: ProPiece["kind"];
  /** For a component or a block of a product: how large it is. */
  size?: { width: number; height: number; room?: boolean };
};

type Props = {
  ref?: React.Ref<HTMLDivElement>;
  kind: ItemKind;
  item: ViewItem;
  product?: {
    home: string;
    pictures: (viewport: "desktop" | "phone", mode: Mode) => React.ReactNode;
  };
  data?: ItemData;
  /** Left out, it is the page of the item and not a view over a list. */
  state?: "ready" | "open" | "leaving";
  /** The live component comes out of its card. */
  lent?: boolean;
  /** It has grown to its place. */
  there?: boolean;
  /** What is around the preview did not load. */
  onAgain?: () => void;
  onBack?: () => void;
  place?: { at: number; count: number; onStep: (by: 1 | -1) => void; /** What a step would lead to. */ peek: (by: 1 | -1) => Beside | undefined };
  /** A press on a link inside. It answers whether the thing it leads to opened in place. */
  onGo?: (link: HTMLAnchorElement) => boolean;
};

/* These have use for more room than their card gives them. The others keep the width they have there, so they only move. */
const ROOMY = new Set(["table", "data-table", "data-grid", "code-editor", "log-view", "diff-view", "sidebar", "resizable", "carousel", "menubar", "navigation-menu", "stepper", "pagination"]);

/* A quiet round control, in the inspector and in the bar at the bottom. */
const ROUND = "size-8 shrink-0 rounded-full text-ink-2 hover:bg-hover hover:text-ink aria-expanded:not-hover:bg-transparent aria-pressed:bg-hover aria-pressed:text-ink";

/**
 * Its own page. Next keeps a page that someone left, hidden, and the bar at the top and sidebar have to be back by then.
 * Only the HTML of a load says it from the start. After a click it waits for the effect: a quick Back can come first, and
 * then the page is drawn hidden and no effect of it ever runs.
 */
function Page({ children }: { children: React.ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = page.current!;
    el.dataset.itemPage = "here";
    return () => {
      el.dataset.itemPage = "left";
    };
  }, []);
  return (
    <div ref={page} data-item-page={typeof window === "undefined" ? "here" : "left"} suppressHydrationWarning>
      {children}
    </div>
  );
}

/* Where a screen is as narrow as on a phone. */
const PHONE_WIDE = "(max-width: 639px)";
const watchPhone = (tell: () => void) => {
  const query = matchMedia(PHONE_WIDE);
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

/* How tall the preview is on a phone. The part of a Pro app leaves room for the button to get it, over the bar at the foot of the window. */
const PAGE_TALL = "h-[min(100svh-4.25rem,200cqw)]";
const PART_TALL = "h-[min(50svh,540px)] sm:h-[min(64svh,540px)]";
const THING_TALL = "h-[min(64svh,540px)]";
const GRADIENT_TALL = "h-[62.5cqw]";

/**
 * One thing of the library: a preview that fills its side, with nothing of ours on it, and beside it the inspector with every
 * control, which is as tall and as round. Where that is hidden or has no room beside it, a bar at the bottom of the window has what is
 * still needed, and the preview ends above it. The documentation follows underneath.
 */
export function ItemView({ ref, kind, item, product, data, state, lent, there, onAgain, onBack, place, onGo }: Props) {
  const over = state !== undefined;
  /* The window under /try is the demo, which is counted as one. */
  const address = kind === "part" ? `products/${item.name}` : `${kind}s/${item.name}`;
  useOpened(kind === "part" ? (item.of ?? "screen") : kind, product || (over && state !== "open") ? undefined : address, !!item.pro);
  const inspectorId = useId();
  const inspectorRef = useRef<HTMLElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);
  const showRef = useRef<HTMLButtonElement>(null);
  const fullRef = useRef<HTMLButtonElement>(null);
  const look = useLook();
  const [density, setDensity] = useState<Density>();
  const stageRef = useRef<HTMLDivElement>(null);
  const { ref: optionsRef, open: optionsOpen, toggle: toggleOptions, leave: leaveOptions } = useOptions(inspectorRef, state);
  const barRef = useRef<HTMLDivElement>(null);
  /* On a phone the menu of a demo is in the options, so it covers nothing of the preview. */
  const phoneWide = useSyncExternalStore(watchPhone, () => matchMedia(PHONE_WIDE).matches, () => false);
  const [menu, setMenu] = useState<DemoMenu & { of: string; pick: (value: string) => void }>();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [example, setExample] = useState("");
  const [name, setName] = useState(item.name);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [viewport, setViewport] = useState<"desktop" | "phone">("desktop");
  /* A screen with a look of its own starts in its mode, and only its window changes. The others follow the site. */
  const [mode, setMode] = useState(item.mode);
  /* The page or state of a screen of Plain Pro. */
  const [asked, setAsked] = useState("");
  /* On its own page something of the list at its end can be open over it, and what runs can be in one place only. */
  const [covered, setCovered] = useState(false);
  const { beside: next, counting } = useSlide(stageRef, barRef, place, phoneWide && state === "open");
  /* Another one starts with its preview. */
  if (name !== item.name) {
    setName(item.name);
    setTab("preview");
    setExample("");
    setMode(item.mode);
    setDensity(undefined);
    setAsked("");
    setViewport("desktop");
  }
  /* It goes back into its card as the card shows it. */
  if (state === "leaving" && (example || tab === "code" || viewport === "phone")) {
    setTab("preview");
    setViewport("desktop");
    setExample("");
  }

  /*
   * Over a list the window stays scrolled where the list is, and a reload would bring the page of the item back that far down.
   * So the browser is told not to bring a place back for this address.
   */
  useEffect(() => {
    if (state !== undefined && state !== "open") return;
    const going = () => (history.scrollRestoration = "manual");
    let soon: ReturnType<typeof setTimeout> | undefined;
    /* It goes back to normal once the browser has had its turn, after the page has loaded. */
    const loaded = () => (soon = setTimeout(() => (history.scrollRestoration = "auto")));
    if (document.readyState === "complete") loaded();
    else window.addEventListener("load", loaded);
    window.addEventListener("pagehide", going);
    return () => {
      clearTimeout(soon);
      window.removeEventListener("load", loaded);
      window.removeEventListener("pagehide", going);
    };
  }, [state]);

  /* A code editor or a field with text has a use for Escape first. It has done with it by the time the key gets here, so this looks before. */
  const spared = useRef(false);
  const before = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    spared.current = !!document.fullscreenElement || !!document.querySelector("[data-radix-popper-content-wrapper], [role=dialog][data-state=open]") || !!(e.target as Partial<Element>).closest?.("[data-escape]");
  });
  const keys = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    /* Open options have a use for it first (useOptions). */
    if (e.key === "Escape") return spared.current ? undefined : onBack?.();
    const at = e.target as Element;
    /* In the preview and in a control the arrows belong to what is there, and so they do in a popup of the preview, which is drawn outside of the view. */
    if (at !== document.body && (!at.closest?.("[data-item-view]") || (at.closest("aside") && !at.closest("[data-item-steps], [data-item-hide]")) || at.closest("[data-item-thing], [role=group], input, textarea, select, pre, [contenteditable]:not([contenteditable='false']), [role=radiogroup], [role=menu], [role=slider], [role=tablist]"))) return;
    if (e.key === "ArrowLeft") place?.onStep(-1);
    if (e.key === "ArrowRight") place?.onStep(1);
  });
  useEffect(() => {
    if (state !== "open") return;
    document.addEventListener("keydown", before, true);
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("keydown", before, true);
      document.removeEventListener("keydown", keys);
    };
  }, [state]);

  /* A whole page, or a block that fills the canvas comfortably. Every asset shares the same inset inspector island. */
  const screen = kind === "screen" || (kind === "part" && item.of !== "component");
  const isBlock = kind === "part" && item.of === "block";
  const isWholePage = screen && !isBlock;
  const isGradient = kind === "gradient";
  const list = kind === "part" ? `/products/${item.name.split("/")[0]}` : `/${kind}s`;
  const back = product?.home ?? (item.of ? `${list}#${item.of}s` : list);
  /* It runs in a frame. */
  const framed = screen || kind === "part" || (kind === "component" && !!item.pro);
  const centeredFrame = framed && !isWholePage;
  /* Where Plain Pro is closed there is only what has a picture. */
  const closed = useProClosed();
  const demos = !!(product || item.pro || item.of);
  const views = (data?.views ?? []).filter(({ pictures }) => !closed || pictures);
  const view = views.find(({ id }) => id === asked) ?? views[0];
  const Title = over ? "h2" : "h1";
  /* A press beside it goes back to the list, as the arrow does. One that only closes a menu stays. */
  const router = useRouter();
  const beside = useRef(false);
  const isBeside = (e: React.MouseEvent) => e.currentTarget.contains(e.target as Node) && !(e.target as Element).closest("[data-item-panel], [data-item-around], a, button");
  const leave = {
    onPointerDown: (e: React.PointerEvent) => {
      beside.current = e.button === 0 && isBeside(e) && !document.querySelector("[data-radix-popper-content-wrapper]");
    },
    onClick: (e: React.MouseEvent) => {
      /* The second press of a double press is on the card that opened it, which is now under this. */
      if (e.detail > 1 || !beside.current || !isBeside(e)) return;
      if (over) onBack?.();
      else router.push(back);
    },
  };
  const registryName = isGradient ? "gradient" : item.name;
  const install = `npx shadcn@latest add ${data?.install ?? `@${item.pro ? "plain-pro" : "plain-ui"}/${registryName}`}`;
  const installPending = (kind === "part" || kind === "skill" || isGradient) && !data;

  const main = product ? (
    <div className="grid">
      {item.pro && <UnlockPro />}
      <Button asChild size="lg" className={item.pro ? "not-pro:hidden" : undefined}>
        <Link href={`${product.home}#get-it`}>Get the code</Link>
      </Button>
    </div>
  ) : isGradient && !item.pro ? (
    <GradientCopies name={item.name} install={install} />
  ) : (
    <div className="flex min-w-0 gap-1.5">
      {item.pro && <UnlockPro className="min-w-0 flex-1" />}
      <CopyButton
        size="lg"
        variant="default"
        value={install}
        copiedLabel="Copied"
        failedLabel="Not copied"
        onCopyError={() => toast.error("Could not reach the clipboard")}
        disabled={installPending}
        className={cn("min-w-0 flex-1 px-4 text-primary-foreground", item.pro && "not-pro:hidden")}
      >
        Copy command
      </CopyButton>
      {!item.pro && <ItemMore kind={kind} name={item.name} of={example} data={data} size="icon-lg" className="shrink-0 rounded-full" />}
    </div>
  );
  /* The file of a screen is long, so it comes when someone gets near what needs it. */
  const near = () => {
    void code().catch(() => {});
    if (data?.source) void loadSource(data.source).catch(() => {});
  };
  /* A finger is never near before it presses. So it also comes once the screen runs, unless they save data. */
  const early = () => {
    if (data?.source && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) void loadSource(data.source).catch(() => {});
  };

  const steps = place && (
    <div data-item-steps className="flex items-center">
      <Button variant="ghost" size="icon-sm" className={ROUND} aria-label="Previous" data-tip="Previous" disabled={place.at <= 0} onClick={() => place.onStep(-1)}>
        <ChevronLeftIcon />
      </Button>
      <span className="min-w-14 text-center @max-[23rem]/viewer:hidden text-[12.5px] font-medium whitespace-nowrap text-ink-2 tabular-nums">
        {place.at + 1} of {place.count.toLocaleString("en")}
      </span>
      <Button variant="ghost" size="icon-sm" className={ROUND} aria-label="Next" data-tip="Next" disabled={place.at >= place.count - 1} onClick={() => place.onStep(1)}>
        <ChevronRightIcon />
      </Button>
    </div>
  );

  const save = <SaveButton key={item.name} icon variant="ghost" title={item.title} name={product?.home.slice(1) ?? address} className={ROUND} />;

  const showTheme = !demos || !closed || !!product || !!(view?.pictures?.light && view.pictures.dark);
  const inspectorBody =
    kind === "skill" ? (
      <ItemSkill name={item.name} asked />
    ) : isGradient ? (
      <GradientControls key={item.name} name={item.name} />
    ) : screen ? (
      <ScreenOptions
        views={views}
        pickedView={view?.id}
        onView={setAsked}
        mode={mode ?? look.mode}
        onMode={setMode}
        showTheme={showTheme}
        viewport={isWholePage && (!closed || !demos || product || view?.pictures?.phone) ? viewport : undefined}
        onViewport={isWholePage ? setViewport : undefined}
        menu={phoneWide && menu?.of === item.name ? menu : undefined}
        menuComes={!demos}
      />
    ) : (
      <ComponentOptions
        mode={mode ?? look.mode}
        setMode={setMode}
        density={density ?? look.density}
        setDensity={setDensity}
        showTheme={showTheme}
        demos={demos}
        data={data}
        example={example}
        onExample={setExample}
      />
    );

  /* What is in Pro has a Code tab for someone who has Pro, and nobody else sees that there is one (not-pro:hidden). Its code is not here for either. */
  const canCode = !product && (!item.pro || framed);
  const forPro = item.pro && "not-pro:hidden";
  const utilities = (
    <div className="flex items-center">
      {!isWholePage && tab === "preview" && <FullscreenButton ref={fullRef} target={stageRef} className={ROUND} />}
      {isGradient && !item.pro && tab === "preview" && <GradientDownload name={item.name} className={ROUND} />}
      {demos
        ? view && <ProTab title={item.title} live={view.live} mode={mode} pictures={kind === "part" ? `/try/${item.name.split("/")[0]}` : undefined} />
        : screen && <NewTab title={item.title} href={`/try/${item.name}${mode && mode !== item.mode ? `?mode=${mode}` : ""}`} />}
      {save}
      <CopyLinkButton key={`link-${item.name}`} title={item.title} className={ROUND} />
    </div>
  );
  const goBack = over ? (
    <Button variant="ghost" size="icon-sm" className={ROUND} aria-label="Back" data-tip="Back" onClick={onBack}>
      <ArrowLeftIcon />
    </Button>
  ) : (
    <Button asChild variant="ghost" size="icon-sm" className={ROUND}>
      <Link href={back} aria-label={product ? `Back to the page of the ${item.title}` : "Back to the list"} data-tip="Back to the list">
        <ArrowLeftIcon />
      </Link>
    </Button>
  );
  /* The bar stays while the page scrolls, so there the preview may be out of sight. */
  const pickTab = (next: "preview" | "code") => {
    setTab(next);
    leaveOptions();
    requestAnimationFrame(() => {
      const stage = stageRef.current;
      if (stage && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: "start", behavior: glide() });
    });
  };
  const tabs = (className?: string) => canCode && (
    <div onPointerEnter={near} onFocus={near} className={cn(forPro, className)}>
      <Seg
        label="View"
        value={tab}
        onChange={pickTab}
        options={[
          { value: "preview", label: "Preview" },
          { value: "code", label: "Code" },
        ]}
      />
    </div>
  );
  /* The button that was pressed goes away with it, so the focus goes on to the one that takes it back. */
  const showInspector = (open: boolean) => {
    flushSync(() => setInspectorOpen(open));
    (open ? hideRef : showRef).current?.focus({ preventScroll: true });
  };

  const body = (
    <div
      onClickCapture={(e) => {
        const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
        if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onGo?.(link)) e.preventDefault();
      }}
      /* What is beside what follows the room it has, which beside a sidebar is less than the window. */
      className={cn(WIDTH, "@container/viewer pb-3 sm:px-6")}
    >
      <div
        data-item-panel
        className={cn(
          /* While a finger moves it, what is beside stays out of sight. */
          "data-sliding:max-sm:overflow-x-clip",
          "relative grid grid-cols-[minmax(0,1fr)] transition-[grid-template-columns,column-gap,height,max-width] duration-(--motion-base) ease-plain motion-reduce:transition-none",
          /* The preview has the shape of the pictures (PAGE_SIZES), so all of the page is there. A low window cuts it off at its foot, but a gradient gets smaller there, so it is always the picture of its card. */
          isGradient && ["@5xl/viewer:mx-auto", inspectorOpen ? "@5xl/viewer:max-w-[min(100%,max(440px,100dvh-5rem)*1.6+316px)]" : "@5xl/viewer:max-w-[min(100%,max(320px,100dvh-6rem)*1.6)]"],
          inspectorOpen
            ? "@5xl/viewer:h-[max(440px,min(100dvh-5rem,(100cqw-316px)*0.625))] @5xl/viewer:grid-cols-[minmax(0,1fr)_304px] @5xl/viewer:gap-x-3"
            : "@5xl/viewer:h-[max(320px,min(100dvh-6rem,100cqw*0.625))] @5xl/viewer:grid-cols-[minmax(0,1fr)_0px]",
        )}
      >
        <div ref={stageRef} data-item-stage className={cn("max-sm:touch-pan-y max-sm:touch-pinch-zoom in-data-sliding:translate-x-(--slide) in-data-[sliding=settle]:transition-[translate] in-data-[sliding=settle]:duration-200 in-data-[sliding=settle]:ease-plain motion-reduce:transition-none group/stage scroll-mt-4 @container/stage relative isolate z-1 min-w-0 overflow-hidden bg-canvas sm:rounded-[28px] dark:bg-surface fullscreen:rounded-none fullscreen:h-dvh fullscreen:bg-canvas @5xl/viewer:h-auto", isWholePage ? [PAGE_TALL, /* A phone on a tablet needs more height than a page. */ viewport === "phone" ? "sm:h-[min(100svh-6rem,820px)]" : "sm:h-[min(100svh-6rem,62.5cqw)]"] : isGradient ? /* It covers its stage. A background would show around it when the movement drops a frame. */ [GRADIENT_TALL, "bg-transparent dark:bg-transparent"] : framed ? PART_TALL : THING_TALL)}>
          <div
            data-item-room
            inert={tab === "code"}
            data-density={kind === "component" ? density ?? look.density : undefined}
            /* A sample link goes nowhere, or Back would have one more step to take. */
            onClick={(e) => (e.target as Element).closest('a[href="#"]') && e.preventDefault()}
            /* An element that is moved in here by hand has a place of its own, which React never touches. */
            className={cn(
              "absolute inset-0",
              kind === "component" && mode && [mode, "bg-canvas text-ink", mode === "dark" && "bg-surface"],
              framed || isGradient ? "p-0" : "grid place-items-center overflow-auto px-6 py-10 sm:px-10",
              tab === "code" && "invisible",
            )}
          >
            {(kind === "component" || kind === "skill") && !framed && (
              <>
                <div key={`slot ${item.name}`} data-item-slot hidden={!lent || !!example} className={cn("grid w-full grid-cols-1 place-items-center", kind === "skill" || ROOMY.has(item.name) ? "max-w-[680px]" : "max-w-(--card-thing,420px)")} />
                {!lent && state !== "ready" && (
                  <div data-item-thing hidden={!!example} key={`own ${item.name}`} className={cn("grid w-full grid-cols-1 place-items-center", kind === "skill" || ROOMY.has(item.name) ? "max-w-[680px]" : "max-w-[420px]")}>
                    {kind === "skill" ? <ItemSkill name={item.name} /> : <ItemDemo name={item.name} />}
                  </div>
                )}
                {example && (
                  <div key={example} data-item-thing className="grid w-full max-w-[640px] animate-in grid-cols-1 place-items-center duration-(--motion-slow) fade-in-0">
                    <ItemDemo name={item.name} example={example} />
                  </div>
                )}
              </>
            )}
            {isGradient && state !== "ready" && <GradientStage key={item.name} name={item.name} title={item.title} pro={item.pro} small={item.picture} leaving={state === "leaving"} />}
            {product ? (
              <div data-item-thing className="size-full overflow-auto pb-16">
                <p className="py-5 text-center text-[13px] text-ink-2">Linked screenshots</p>
                {product.pictures(viewport, mode ?? look.mode)}
              </div>
            ) : framed && state !== "ready" && !covered && (
              <ItemFrame
                part={centeredFrame}
                item={item}
                view={view}
                mode={mode}
                viewport={isWholePage ? viewport : "desktop"}
                there={!over || !!there}
                leaving={state === "leaving"}
                onReady={screen ? early : undefined}
                outside={phoneWide}
                onMenu={screen ? (next, pick) => setMenu(next && { ...next, of: item.name, pick }) : undefined}
              />
            )}
          </div>

          {tab === "code" && (
            <div data-item-code className="absolute inset-0 overflow-y-auto overscroll-y-none px-3 py-5 sm:px-6">
              {data ? <CodeParts kind={kind} name={item.name} data={data} example={example} /> : <Waits className="h-12" onAgain={onAgain} />}
            </div>
          )}

          {/* The controls are not in what fills the screen, and a tablet has no Escape. */}
          <Button type="button" variant="secondary" size="icon-md" aria-label="Exit fullscreen" data-tip="Exit fullscreen" className="absolute top-3 right-3 z-10 hidden rounded-full group-fullscreen/stage:inline-flex" onClick={() => void document.exitFullscreen().then(() => fullRef.current?.focus({ preventScroll: true })).catch(() => {})}>
            <MinimizeIcon play="none" />
          </Button>
        </div>

        {next && <BesideOne next={next} page={isWholePage} className={isWholePage ? PAGE_TALL : isGradient ? GRADIENT_TALL : framed ? PART_TALL : THING_TALL} />}
        {/* Where it is in the list, over the preview while a finger moves it. */}
        {place && counting && (
          <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 flex items-end justify-center pb-3 sm:hidden", isWholePage ? PAGE_TALL : isGradient ? GRADIENT_TALL : framed ? PART_TALL : THING_TALL)}>
            <p className="rounded-full bg-raised px-3 py-1 text-[12.5px] font-medium text-ink tabular-nums shadow-float">
              {place.at + 1} of {place.count.toLocaleString("en")}
            </p>
          </div>
        )}

        <aside
          ref={inspectorRef}
          id={inspectorId}
          data-item-around
          className={cn(
            "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[24px] bg-canvas transition-opacity duration-(--motion-base) motion-reduce:transition-none max-sm:mx-1.5 sm:rounded-[28px] sm:@max-5xl/viewer:mt-18 @5xl/viewer:*:w-[304px] dark:bg-surface",
            framed && !isWholePage ? "@max-5xl/viewer:mt-3" : "@max-5xl/viewer:mt-15",
            !inspectorOpen && "@5xl/viewer:invisible @5xl/viewer:opacity-0",
          )}
        >
          <div className="hidden items-center justify-between px-3 pt-3 @5xl/viewer:flex">
            {goBack}
            <Button ref={hideRef} data-item-hide type="button" variant="ghost" size="icon-sm" aria-expanded={inspectorOpen} aria-controls={inspectorId} aria-label="Hide inspector" data-tip="Hide inspector" onClick={() => showInspector(false)} className={ROUND}>
              <PanelRightIcon play="none" />
            </Button>
          </div>
          <div className="grid gap-3 px-5 pt-4 pb-2 @5xl/viewer:pt-2">
            <div className="flex min-w-0 items-center gap-2">
              <Title className="truncate text-[17px] font-medium tracking-[-0.02em] text-ink">{item.title}</Title>
              {item.pro && <ProBadge small />}
              {/* Where the bar has no room for it. It is also the way for someone who can't swipe. */}
              <div className="ms-auto shrink-0 sm:hidden">{steps}</div>
            </div>
            {tabs("hidden @5xl/viewer:block")}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-5 overflow-y-auto px-5 py-3 empty:py-0">
            {/* What is in a product says which one, and leads to it. */}
            {kind === "part" && (
              <Row label="From" className="-mb-2">
                {data?.part?.logo && (
                  <Link href={data.part.href} className="flex min-w-0 items-center gap-2 rounded-md text-ink hover:underline focus-ring">
                    <LogoTile logo={data.part.logo} className="size-5" />
                    <span className="truncate">{data.part.title}</span>
                  </Link>
                )}
              </Row>
            )}
            {inspectorBody}
          </div>

          <div className="grid gap-3 px-4 pt-2 pb-4">
            <div className="flex items-center justify-between gap-1">
              <div className="hidden @5xl/viewer:block">{steps}</div>
              {utilities}
            </div>
            {main}
          </div>
        </aside>
      </div>

      {/* Simplified single-column documentation panel below the viewer */}
      {!product && <AboutPanel item={item} data={data} screen={screen} onAgain={onAgain} className={inspectorOpen ? undefined : "@5xl/viewer:mt-18"} />}

      {/* A whole product has more on its own page. Over a list it comes once the view is at its place. */}
      {!product && (kind === "screen" || kind === "part") && (!over || there) && (
        <div className="mt-14 max-sm:px-4 sm:mt-20">
          <MoreLater key={item.name} href={kind === "part" ? `/products/${item.name}` : `/screens/${item.name}`} kind={item.of ?? kind} about={data?.about} within={over} onOpen={setCovered} />
        </div>
      )}

      {/* It stands under the preview and never on it. Further down the page it stays in sight. */}
      <div ref={barRef} data-item-around data-item-bar className={cn("pointer-events-none sticky bottom-3 z-10 mt-3 flex justify-center max-sm:touch-pan-y max-sm:touch-pinch-zoom px-3 *:pointer-events-auto max-sm:gap-2", inspectorOpen && "@5xl/viewer:hidden")}>
        {/* On a phone the way back stands alone, so that the bar has only what changes the view. */}
        <div className="self-center rounded-full bg-raised p-1 shadow-float sm:hidden">{goBack}</div>
        <div className="flex items-center gap-0.5 rounded-full bg-raised p-1 shadow-float max-sm:gap-1.5">
          <div className="flex items-center gap-0.5 max-sm:hidden">
            {goBack}
            {steps}
          </div>
          {item.pro ? (
            <>
              {tabs("max-sm:hidden")}
              {/* A phone has the preview and the way to get it. Someone who has Pro copies the command, which is all its Code tab has. */}
              <Seg label="View" value={tab} onChange={pickTab} options={[{ value: "preview", label: "Preview" }]} className="sm:hidden" />
              <UnlockPro className="h-8 px-4 text-[13px] sm:hidden" />
              {product ? (
                <Button asChild size="sm" className="hidden h-8 px-4 pro:max-sm:inline-flex">
                  <Link href={`${product.home}#get-it`}>Get the code</Link>
                </Button>
              ) : (
                kind !== "skill" && (
                  <CopyButton size="sm" variant="default" value={install} copiedLabel="Copied" failedLabel="Not copied" onCopyError={() => toast.error("Could not reach the clipboard")} disabled={installPending} className="hidden h-8 px-4 text-primary-foreground pro:max-sm:inline-flex">
                    Copy command
                  </CopyButton>
                )
              )}
            </>
          ) : (
            tabs()
          )}
          <Button ref={optionsRef} type="button" variant="ghost" size="icon-sm" className={cn(ROUND, "aria-expanded:bg-hover aria-expanded:text-ink aria-expanded:not-hover:bg-hover @5xl/viewer:hidden")} aria-expanded={optionsOpen} aria-controls={inspectorId} aria-label="Options" data-tip="Options" onClick={toggleOptions}>
            <SlidersIcon />
          </Button>
          <Button ref={showRef} type="button" variant="ghost" size="icon-sm" className={cn(ROUND, "hidden @5xl/viewer:inline-flex")} aria-expanded={inspectorOpen} aria-controls={inspectorId} aria-label="Show inspector" data-tip="Show inspector" onClick={() => showInspector(true)}>
            <PanelRightIcon play="none" />
          </Button>
        </div>
      </div>
    </div>
  );

  /* Its own page uses the same distraction-free viewer shell (app/site.css hides the sidebar, top bar, and panel frame). */
  if (!over)
    return (
      <Page>
        <div {...leave} className="min-h-dvh bg-page">
          {screen && item.pro && (
            <Suspense>
              <AskedView onAsk={setAsked} />
            </Suspense>
          )}
          <div data-item-view className="sm:pt-6">
            {body}
          </div>
        </div>
      </Page>
    );
  return (
    <div
      ref={ref}
      role="region"
      aria-label={item.title}
      tabIndex={-1}
      data-item-view={state}
      {...leave}
      inert={state !== "open"}
      /* Above the app-shell bar, panel frame, and sidebar; below dialogs, menus, and toasts. */
      className={cn("fixed inset-0 z-45 overflow-x-hidden overflow-y-auto overscroll-y-none text-[length:var(--fs-ui)] text-ink outline-none sm:pt-6", state === "ready" && "invisible")}
    >
      <div data-item-behind className="fixed inset-0 bg-page" />
      <div className="relative">{body}</div>
    </div>
  );
}

/** What a swipe brings in, as it will look when it has opened. */
function BesideOne({ next, page, className }: { next: Beside & { by: 1 | -1 }; /** It fills the preview from edge to edge. */ page: boolean; /** As tall as the preview. */ className: string }) {
  return (
    <div aria-hidden inert data-item-beside className={cn("pointer-events-none absolute inset-x-0 top-0 overflow-hidden bg-canvas in-data-[sliding=settle]:transition-[translate] in-data-[sliding=settle]:duration-200 in-data-[sliding=settle]:ease-plain motion-reduce:transition-none sm:hidden dark:bg-surface", className, next.by > 0 ? "translate-x-[calc(var(--slide)+100%+12px)]" : "translate-x-[calc(var(--slide)-100%-12px)]")}>
      {next.gradient ? (
        <GradientStage name={next.name} title={next.title} />
      ) : next.demo ? (
        <div className="grid size-full place-items-center px-6">
          <ItemDemo name={next.name} />
        </div>
      ) : next.picture ? (
        /* eslint-disable-next-line @next/next/no-img-element -- the one of the card, made at this size already */
        <img src={next.picture} alt="" className={page ? "absolute inset-x-0 top-0 w-full" : "absolute inset-0 m-auto max-h-full max-w-full object-contain"} />
      ) : (
        <p className="grid size-full place-items-center px-6 text-center text-[15px] font-medium text-ink-2">{next.title}</p>
      )}
    </div>
  );
}

/** The search opens the page or state that was asked for, as ?view=. It can ask for another one while the page is open. */
function AskedView({ onAsk }: { onAsk: (id: string) => void }) {
  const asked = useSearchParams().get("view");
  const ask = useEffectEvent(onAsk);
  useEffect(() => {
    if (asked) ask(asked);
  }, [asked]);
  return null;
}

function NewTab({ title, href }: { title: string; href: string }) {
  return (
    <Button asChild variant="ghost" size="icon-sm" className={ROUND}>
      <a href={href} target="_blank" rel="noopener" aria-label={`Open ${title} in a new tab`} data-tip="Open in a new tab">
        <ExpandIcon />
      </a>
    </Button>
  );
}

/** Something of Plain Pro alone in a tab, where it is open. */
function ProTab({ title, live, mode, pictures }: { title: string; live: string; mode?: Mode; /** Where the pictures of its product are, for when it is not. */ pictures?: string }) {
  const site = useLook().mode;
  const href = useOwnTab(live, mode ?? site) ?? pictures;
  return href ? <NewTab title={title} href={href} /> : null;
}

/** Copies the current asset link with inline checkmark feedback. */
function CopyLinkButton({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Link copied", { description: title });
    } catch {
      toast.error("Could not copy the link");
    }
  }
  return (
    <Button type="button" variant="ghost" size="icon-md" className={className} aria-label={copied ? "Link copied" : `Copy link to ${title}`} data-tip={copied ? "Copied" : "Copy link"} onClick={copy}>
      {copied ? <CheckIcon play="mount" className="text-ok-ink" /> : <LinkIcon />}
    </Button>
  );
}

const noopSubscribe = () => () => {};
const isFullscreenSupported = () => Boolean(document.fullscreenEnabled);

/** Shows the stage alone on the whole screen, for what has no tab of its own, such as a component or a gradient. The stage has the way back. */
function FullscreenButton({ ref, target, className }: { ref: React.Ref<HTMLButtonElement>; target: React.RefObject<HTMLDivElement | null>; className?: string }) {
  const supported = useSyncExternalStore(noopSubscribe, isFullscreenSupported, () => false);
  if (!supported) return null;
  return (
    <Button ref={ref} type="button" variant="ghost" size="icon-md" className={className} aria-label="Fullscreen" data-tip="Fullscreen" onClick={() => void target.current?.requestFullscreen().catch(() => {})}>
      <MaximizeIcon play="none" />
    </Button>
  );
}

/** A clean control row inside the inspector island. */
function Row({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-h-9 items-center justify-between gap-3 text-[13.5px] text-ink-2", className)}>
      <span>{label}</span>
      {children}
    </div>
  );
}

/* As a row of the sidebar. A finger gets a taller one. */
const PICK = "flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13.5px] text-ink-2 transition-colors duration-(--motion-fast) hover:bg-hover hover:text-ink focus-ring-inset aria-pressed:bg-raised aria-pressed:text-ink aria-pressed:shadow-raised pointer-coarse:h-10";

function PreviewTheme({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <Row label="Theme">
      <Seg label="Theme" value={mode} onChange={onChange} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
    </Row>
  );
}

function ScreenOptions({
  views,
  pickedView,
  onView,
  mode,
  onMode,
  showTheme,
  viewport,
  onViewport,
  menu,
  menuComes,
}: {
  views: NonNullable<ItemData["views"]>;
  pickedView?: string;
  onView: (id: string) => void;
  showTheme: boolean;
  mode: Mode;
  onMode: (mode: Mode) => void;
  viewport?: "desktop" | "phone";
  onViewport?: (viewport: "desktop" | "phone") => void;
  menu?: DemoMenu & { pick: (value: string) => void };
  /** Every free screen has a menu, which its demo tells once it runs. */
  menuComes: boolean;
}) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        {showTheme && <PreviewTheme mode={mode} onChange={onMode} />}
        {viewport && onViewport && (
          /* A phone shows the page at phone size in any case. */
          <Row label="Viewport" className="max-sm:hidden">
            <Seg
              label="Viewport"
              value={viewport}
              onChange={onViewport}
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "phone", label: "Phone" },
              ]}
            />
          </Row>
        )}
      </div>
      {views.length > 1 && pickedView && (
        <div role="group" aria-label="Page or state" className="grid gap-1.5">
          <span className="text-[12.5px] text-ink-2">State</span>
          <FilterMenu label="Page or state" picked={pickedView} choices={views} onPick={onView} className="w-full justify-between" />
        </div>
      )}
      {menu && (
        <div role="group" aria-label={menu.label} className="grid gap-1.5">
          <span className="text-[12.5px] text-ink-2">{menu.label}</span>
          <FilterMenu label={menu.label} picked={menu.value} choices={menu.options.map((one) => ({ id: one.value, label: one.label }))} onPick={menu.pick} className="w-full justify-between" />
        </div>
      )}
      {/* Its room is there from the start, or the buttons below would move away under a finger. */}
      {!menu && menuComes && (
        <div aria-hidden="true" className="grid gap-1.5 sm:hidden">
          <span className="text-[12.5px]">&nbsp;</span>
          <span className={cn(PILL, "w-full")} />
        </div>
      )}
    </div>
  );
}

function ComponentOptions({ mode, setMode, density, setDensity, showTheme, demos, data, example, onExample }: {
  mode: Mode;
  setMode: (mode: Mode) => void;
  density: Density;
  setDensity: (density: Density) => void;
  showTheme: boolean;
  demos?: boolean;
  data?: ItemData;
  example: string;
  onExample: (id: string) => void;
}) {
  return (
    <>
      <div className="grid gap-1.5">
        {showTheme && <PreviewTheme mode={mode} onChange={setMode} />}
        {!demos && (
          <Row label="Density">
            <Seg
              label="Density"
              value={density}
              onChange={setDensity}
              options={[
                { value: "comfortable", label: "Normal" },
                { value: "compact", label: "Compact" },
              ]}
            />
          </Row>
        )}
      </div>
      {!!data?.examples.length && (
        <div role="group" aria-label="Examples" className="-mx-2.5 grid gap-0.5">
          <p className="mb-1 px-2.5 text-[12.5px] text-ink-2">Examples</p>
          {[{ id: "", title: "Overview" }, ...data.examples].map(({ id, title }) => (
            <button key={id} type="button" aria-pressed={id === example} onClick={() => onExample(id)} className={PICK}>
              <span className="truncate">{title}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/** Calm single-column progressive disclosure row used in the documentation panel. */
function DocRow({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group/doc">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-full px-1 py-2.5 text-[14.5px] font-medium text-ink transition-colors hover:text-ink-2 focus-ring [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <ChevronDownIcon play="none" className="size-4 shrink-0 text-ink-3 transition-transform duration-(--motion-base) group-open/doc:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="grid grid-cols-1 gap-5 pt-1 pb-6 text-[14.5px] leading-relaxed text-ink-2">{children}</div>
    </details>
  );
}

/** In the place of what is on its way, or did not come. */
function Waits({ className, onAgain }: { className: string; onAgain?: () => void }) {
  if (!onAgain) return <Skeleton className={cn("rounded-[16px]", className)} />;
  return (
    <div className="flex min-h-12 items-center justify-center gap-3 text-[14px] text-ink-2">
      <span role="alert">The details did not load.</span>
      <Button size="sm" variant="secondary" onClick={onAgain}>
        Try again
      </Button>
    </div>
  );
}

const line = (one: ItemLine) =>
  typeof one === "string" ? (
    one
  ) : (
    <>
      {one.text}{" "}
      {one.links.map(({ href, title }, n) => (
        <Fragment key={href}>
          {n > 0 && ", "}
          <A href={href}>{title}</A>
        </Fragment>
      ))}
      .
    </>
  );

function AboutPanel({ className, ...props }: { item: ViewItem; data?: ItemData; screen: boolean; onAgain?: () => void; className?: string }) {
  return (
    <div data-item-around className={cn("mx-1.5 mt-3 rounded-[24px] bg-canvas px-6 py-7 sm:mx-0 sm:rounded-[28px] sm:px-10 sm:py-9 dark:bg-surface", className)}>
      <About {...props} />
    </div>
  );
}

/* Meaningful grouping keys for progressive disclosure below the viewer. */
const USAGE_TITLES = new Set(["When to use it", "When not to use it", "Good to know", "When your agent reads it"]);
const DEPS_TITLES = new Set(["What it adds"]);

/**
 * Calm single-column documentation underneath the viewer. Overview and Options stay directly visible;
 * longer technical sections fold neatly into progressive disclosures so every detail remains accessible
 * without creating a dense multi-column wall of text.
 */
function About({ item, data, screen, onAgain }: { item: ViewItem; data?: ItemData; screen: boolean; onAgain?: () => void }) {
  if (!data) return <Waits className="h-28" onAgain={onAgain} />;

  const usageLists = data.lists.filter((one) => USAGE_TITLES.has(one.title));
  const depsLists = data.lists.filter((one) => DEPS_TITLES.has(one.title));
  const techLists = data.lists.filter((one) => !USAGE_TITLES.has(one.title) && !DEPS_TITLES.has(one.title));
  const hasAccessibilityGroup = techLists.length > 0 || Boolean(data.keyboard?.length);
  const hasDisclosures = usageLists.length > 0 || depsLists.length > 0 || hasAccessibilityGroup;

  return (
    <div className="mx-auto grid max-w-[820px] grid-cols-1 gap-7 [overflow-wrap:anywhere] [&>*]:min-w-0">
      {/* Overview: concise description (title lives once in the inspector island) */}
      <div className="grid gap-2.5">
        <p className="text-[15.5px] leading-relaxed text-ink-2">{data.text}</p>
        {data.part && (
          <p className="text-[14px] leading-relaxed text-ink-2">
            {item.of ? "Part of the" : "One of the"} <A href={data.part.href}>{data.part.title}</A>
            {!item.of && " screens"}
            {data.part.product && (
              <>
                , and the way in to the <A href={data.part.product.href}>{data.part.product.title}</A> <ProBadge small className="ml-0.5 align-middle" />
              </>
            )}
            .
          </p>
        )}
        {item.pro && (
          <div className="pt-1 text-[14px] text-ink-2">
            <HowToGet names={data.does ? undefined : data.install.replaceAll("@plain-pro/", "").split(" ")} />
            {data.does && <p className="mt-1 not-pro:hidden">Included in your Pro.</p>}
          </div>
        )}
      </div>

      {/* API reference stays directly scannable at a comfortable width for long types */}
      {(!!data.props?.length || data.takes) && (
        <section className="min-w-0 text-[14px] text-ink-2 [&_td]:align-top [&_td]:[overflow-wrap:anywhere]">
          <h3 className="mb-3 text-[14.5px] font-medium text-ink">Options</h3>
          {!!data.props?.length && (
            <>
              <div className="hidden sm:block [&>div]:border-0 [&>div]:shadow-none">
                <PropsTable props={data.props} />
              </div>
              <dl className="grid grid-cols-1 gap-5 sm:hidden">
                {data.props.map(([prop, type, fallback, text]) => (
                  <div key={prop} className="grid gap-1">
                    <dt className="font-mono font-medium text-ink">{prop}</dt>
                    <dd className="font-mono text-[13px]">{type}</dd>
                    <dd>{text}</dd>
                    {fallback && <dd>Default <code>{fallback}</code></dd>}
                  </div>
                ))}
              </dl>
            </>
          )}
          {data.takes && (
            <p className="mt-3 text-[13.5px] text-ink-2">
              {data.props?.length ? "Every part also takes" : "Its options are"} the props of{" "}
              {data.takes === "element" ? (
                "the element it renders"
              ) : (
                <>
                  its <A href={data.takes.href}>{data.takes.label}</A> part
                </>
              )}
              .
            </p>
          )}
        </section>
      )}

      {/* Progressive disclosure rows in a clean, readable single column */}
      {hasDisclosures && (
        <div className="grid grid-cols-1">
          {data.does && (
            <DocRow title="What the skill does" open>
              <List items={data.does} />
              <ItemSkill className="mt-8 text-ink" />
            </DocRow>
          )}
          {usageLists.length > 0 && (
            <DocRow title={usageLists.length === 1 ? usageLists[0].title : "Usage guidance"}>
              {usageLists.map(({ title, items }) => (
                <div key={title}>
                  {usageLists.length > 1 && <h4 className="mb-2 text-[13.5px] font-medium text-ink">{title}</h4>}
                  <List items={items.map(line)} />
                </div>
              ))}
            </DocRow>
          )}

          {depsLists.length > 0 && (
            <DocRow title="Installation & dependencies">
              {depsLists.map(({ title, items }) => (
                <div key={title}>
                  <List items={items.map(line)} />
                </div>
              ))}
            </DocRow>
          )}

          {hasAccessibilityGroup && (
            <DocRow title={data.keyboard?.length ? "Keyboard and accessibility" : "Details"}>
              {!!data.keyboard?.length && (
                <div>
                  <h4 className="mb-2.5 text-[13.5px] font-medium text-ink">Keyboard</h4>
                  <ul className="grid gap-2">
                    {data.keyboard.map(([keys, does]) => (
                      <li key={keys} className="grid gap-x-4 gap-y-1 sm:grid-cols-[160px_minmax(0,1fr)]">
                        <span className="flex flex-wrap gap-1.5">
                          {keys.split(" / ").map((one) => (
                            <Kbd key={one}>{one}</Kbd>
                          ))}
                        </span>
                        <span>{does}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {techLists.map(({ title, items }) => (
                <div key={title}>
                  <h4 className="mb-2 text-[13.5px] font-medium text-ink">{title}</h4>
                  <List items={items.map(line)} />
                </div>
              ))}
            </DocRow>
          )}
        </div>
      )}

      {data.related.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[14px] text-ink-2">
          <span className="text-ink-2">{screen ? "Made with" : "Related"}</span>
          {data.related.map(({ href, title }) => (
            <A key={href} href={href}>
              {title}
            </A>
          ))}
        </p>
      )}

    </div>
  );
}
