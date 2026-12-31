"use client";

/*
 * The bar at the bottom of the icons, one line, which comes with a pick. It has the icon's
 * name, its install line, Copy SVG and one button that downloads it in the style that is picked. What is used
 * less is in a menu. An icon of Plain Pro has the way to get Pro in place of them, and no code, until it is unlocked.
 */
import { useContext, useEffect, useRef, useState } from "react";

import { ProIconSmall } from "@/components/docs/pro-icon";
import { BookmarkIcon } from "@/components/icons/bookmark";
import { CheckIcon } from "@/components/icons/check";
import { CopyIcon } from "@/components/icons/copy";
import { DownloadIcon } from "@/components/icons/download";
import type { IconVariant } from "@/components/icons/icon";
import { KeyIcon } from "@/components/icons/key";
import { LinkIcon } from "@/components/icons/link";
import { MoreIcon } from "@/components/icons/more";
import { XIcon } from "@/components/icons/x";
import { useSave } from "@/components/site/account/save-button";
import { ProBadge } from "@/components/site/pro-badge";
import { UnlockPro } from "@/components/site/unlock-pro";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { addressOf } from "@/lib/addresses";
import type { ItemData } from "@/lib/item-data";
import { ICON_STYLES, iconUsage } from "@/lib/icons";
import { cn } from "@/lib/utils";

import { Drawing, DrawingsContext, fetchJson, type Drawings } from "./drawings";
import type { ListedIcon } from "./types";
import { pageOf } from "./wall";

const loaded = new Map<string, Promise<ItemData>>();

/** What Plain has about a free icon. Asked for on copy or download so it never competes with playback. */
function detailsOf(name: string) {
  const known = loaded.get(name);
  if (known) return known;
  const answer = fetchJson<ItemData>(`/api/items/icon/${name}`);
  loaded.set(name, answer);
  answer.catch(() => loaded.delete(name));
  return answer;
}

/** The SVG file of an icon in a style. One of Pro is written here, from the drawing that was unlocked. */
async function svgOf({ name, pro }: ListedIcon, style: IconVariant, drawings: Drawings) {
  if (pro) return (await import("@/lib/drawing-svg")).svgOfDrawing(drawings[name].drawing, name, style);
  const found = (await detailsOf(name)).code.find((one) => one.of === style && one.label === "SVG");
  if (!found) throw new Error(`No SVG of ${name}`);
  return found.code;
}

async function download(name: string, style: IconVariant, svg: () => Promise<string>) {
  try {
    const file = URL.createObjectURL(new Blob([await svg()], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = file;
    link.download = `${name}${style === ICON_STYLES[0].id ? "" : `-${style}`}.svg`;
    link.click();
    /* Safari reads the file a moment after the click. */
    window.setTimeout(() => URL.revokeObjectURL(file), 10_000);
  } catch {
    toast.error("Could not download it. Try again.");
  }
}

const copyFailed = () => toast.error("Could not copy it. Try again.");

/** Puts text on the clipboard. Text that has to be asked for first goes as a promise, which Safari needs to tie it to the press. */
/* It is async so that a browser without a clipboard fails the same way as one that says no, and it still asks at once. */
const write = async (text: string | (() => Promise<string>)) =>
  typeof text === "string" ? navigator.clipboard.writeText(text) : navigator.clipboard.write([new ClipboardItem({ "text/plain": text().then((t) => new Blob([t], { type: "text/plain" })) })]);

const installOf = (name: string, pro: boolean) => `npx shadcn@latest add @plain-${pro ? "pro" : "ui"}/icon-${name}`;

/** The rest of what can be done with an icon, in a small menu. It says what it copied on its own button, because a message would lie over the bar. */
function More({ icon, style, svg, onKey }: { icon: ListedIcon; style: IconVariant; svg: () => Promise<string>; onKey?: () => void }) {
  const [copied, setCopied] = useState("");
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(""), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = (what: string, text: string | (() => Promise<string>)) => () => void write(text).then(() => setCopied(what), copyFailed);
  const save = useSave(`icons/${icon.name}`, icon.title);
  const locked = Boolean(icon.sheet);
  const link = () => new URL(addressOf(pageOf(icon.name, style)), window.location.href).href;
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-md" aria-label="More" data-tip="More" className="shrink-0 rounded-full">
            {copied ? <CheckIcon play="mount" className="text-ok-ink" /> : <MoreIcon />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" sideOffset={12} className="min-w-52">
          {!locked && (
            <>
              <DropdownMenuItem className="sm:hidden" onSelect={copy("SVG", svg)}>
                <CopyIcon />
                Copy SVG
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={copy("React code", iconUsage(icon.name, style))}>
                <CopyIcon />
                Copy React
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={copy("Install command", installOf(icon.name, Boolean(icon.pro)))}>
                <CopyIcon />
                Copy install command
              </DropdownMenuItem>
            </>
          )}
          {locked && onKey && (
            <DropdownMenuItem className="pro:hidden" onSelect={onKey}>
              <KeyIcon />
              I have a license key
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => void write(link()).then(() => setCopied("Link"), copyFailed)}>
            <LinkIcon />
            Copy link
          </DropdownMenuItem>
          {save.on && (
            <DropdownMenuItem onSelect={save.press}>
              <BookmarkIcon variant={save.saved ? "solid" : "outline"} className={save.saved ? "text-brand!" : undefined} />
              {save.saved ? "Saved" : "Save"}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <span role="status" className="sr-only">
        {copied ? `${copied} copied` : save.said}
      </span>
    </>
  );
}

/** The line that installs an icon, with a button to copy it. */
function Install({ command, className }: { command: string; className?: string }) {
  return (
    <div className={cn("h-9 min-w-0 flex-1 items-center gap-1 rounded-pill bg-fill ps-3.5 pe-1", className)}>
      {/* A long name makes the line scroll, so the keyboard can reach it too. */}
      <code tabIndex={0} className="min-w-0 flex-1 overflow-x-auto rounded-sm font-mono text-[12.5px] whitespace-nowrap focus-ring-inset [scrollbar-width:none]">{command}</code>
      <CopyButton value={command} label="Copy install command" onCopyError={copyFailed} className="shrink-0 rounded-full" />
    </div>
  );
}

const BOX = "pointer-events-auto rounded-pill border border-line bg-surface text-ink shadow-pop";

export function Dock({ icon, style, onClose, onKey, ref }: {
  icon: ListedIcon | undefined;
  style: IconVariant;
  onClose: () => void;
  /** Asks for a license key, where one can be used. */
  onKey?: () => void;
  ref: React.Ref<HTMLElement>;
}) {
  const preview = useRef<HTMLButtonElement>(null);
  const name = icon?.name;
  const open = icon && !icon.sheet;
  const drawings = useContext(DrawingsContext);
  const svg = () => svgOf(icon!, style, drawings);
  const styled = ICON_STYLES.find(({ id }) => id === style)!.label.toLowerCase();

  useEffect(() => {
    if (!name) return;
    /* It plays where it is in the bar too. Its sound comes from the press on the wall. */
    preview.current?.querySelector("svg")?.dispatchEvent(new Event("icon-play"));
  }, [name]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-43 flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[left] duration-(--motion-slow) ease-plain motion-reduce:transition-none lg:bottom-2 lg:left-(--rail) print:hidden">
      {icon && (
        /* What fits depends on the panel, not on the window: the sidebar takes its share. */
        <div className="@container flex w-full max-w-[880px] justify-center">
          <section ref={ref} tabIndex={-1} aria-label={icon.title} data-dock className={cn(BOX, "flex w-full items-center gap-1.5 p-1.5 focus-ring sm:gap-2")}>
            {icon.sheet ? (
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fill">
                <ProIconSmall sheet={icon.sheet} variant={style} size={20} />
              </span>
            ) : (
              <button key={icon.name} ref={preview} type="button" data-icon-trigger aria-label={`Play the ${icon.title} icon`} className="grid size-9 shrink-0 place-items-center rounded-full bg-fill transition-colors hover:bg-hover focus-ring">
                <Drawing name={icon.name} variant={style} size={20} play="click" data-sound={icon.sound} />
              </button>
            )}
            <p className="flex min-w-0 flex-1 items-center gap-2 pe-1 @[760px]:max-w-52 @[760px]:flex-none">
              <span className="truncate text-[14px] font-medium">{icon.title}</span>
              {icon.sheet && <ProBadge small />}
            </p>
            {open ? (
              <>
                <Install command={installOf(icon.name, Boolean(icon.pro))} className="hidden @[760px]:flex" />
                <CopyButton variant="secondary" size="md" value={svg} onCopyError={copyFailed} className="shrink-0 rounded-full text-ink max-sm:hidden">
                  Copy SVG
                </CopyButton>
                <Button size="md" onClick={() => void download(icon.name, style, svg)} className="shrink-0 rounded-full max-sm:px-3">
                  <DownloadIcon className="max-[399px]:hidden" />
                  <span>
                    Download <span className="max-sm:sr-only">{styled}</span>
                  </span>
                </Button>
              </>
            ) : (
              <>
                <p className="hidden min-w-0 flex-1 truncate text-end text-[13px] text-ink-2 @[560px]:block pro:hidden">Comes with Plain Pro.</p>
                <UnlockPro className="h-9 shrink-0 px-4 text-[14px]" />
                <Install command={installOf(icon.name, true)} className="flex not-pro:hidden" />
              </>
            )}
            <More key={`more ${icon.name}`} icon={icon} style={style} svg={svg} onKey={onKey} />
            <Button variant="ghost" size="icon-md" aria-label="Close" onClick={onClose} className="shrink-0 rounded-full">
              <XIcon />
            </Button>
          </section>
        </div>
      )}
    </div>
  );
}
