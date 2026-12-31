import type { Mode } from "@/lib/look";
import { PRO_LOCAL, PRO_URL } from "@/lib/site";

import { lookOf } from "./look-of";
import { saves } from "./near";
import { LIVE } from "./view-talk";

/*
 * What runs in a preview is a page in a frame, and a frame takes long to start. So there is one for the free
 * screens and one for Plain Pro, and they stay: the next thing opens in the one that is already there. While no preview is open
 * the frame waits out of sight in the page, and warm() starts it there before the click.
 *
 * The page in the frame and this one talk (view-talk.tsx here, frame-talk.tsx in the demos of Plain Pro):
 *
 * - `{ hello: true }` comes once the page can hear.
 * - `{ open, mode, look }` asks for something. `open` is its address, such as /view/pill-auth-screen. `look` has the colours
 *   of this site, for a component or a block of Plain Pro (look-of.ts).
 * - `{ drawn: address, dressed }` comes once that can be used. `dressed` is false while it has no `look`.
 * - `{ failed: true }` comes when it broke.
 * - `{ height }` says how tall a part is.
 * - `{ swipe }` is a finger that went sideways in it (swipe.ts).
 * - `{ menu }` is the menu of a demo, which `outside` in the request asks it to leave out. `{ pick }` picks from it.
 */

/** Something that runs. `live` is its address, on the site or in Plain Pro. */
export type LiveItem = { live: string; pro?: boolean; /** A component or a block, which stands on the ground of this site. */ part?: boolean; /** Left out, it is in the mode of the site. */ mode?: Mode; /** The menu of a demo is shown around the frame. */ outside?: boolean };
export type DemoMenu = { label: string; value: string; options: { value: string; label: string }[] };

/** What an app in a frame may use: its own Copy buttons, its own full screen, and a screen that stays on. */
const ALLOWS = "clipboard-write; fullscreen; screen-wake-lock";
/** How long a frame nobody looks at stays, in milliseconds. An app in it goes on running. */
const KEPT = 3 * 60_000;
/** After this long without a sign of it, something is wrong. A slow phone takes ten seconds for its first one. */
const LATE = 25_000;
/** A page that says nothing this long after it loaded is not ours: the browser's own page for a lost connection. */
const SILENT = 5000;

export type Shown = { drawn: boolean; failed: boolean; /** How tall a part says it is. */ height: number; menu?: DemoMenu };
const NOTHING: Shown = { drawn: false, failed: false, height: 0 };

/** What only one kind of thing says. A gradient of Pro has two: how each looks at the start, and which one is drawn (gradients/pro-live.tsx). */
export type Heard = { gradients?: Parameters<typeof import("./gradients/editor").learn>[0]; gradient?: string };

class LiveFrame {
  private frame: HTMLIFrameElement | undefined;
  private item: LiveItem | undefined;
  private hears = false;
  private shown = NOTHING;
  private place: HTMLElement | undefined;
  private tell: (() => void) | undefined;
  /** What the page in the frame says that is not one of the above. */
  private hear: ((data: Heard) => void) | undefined;
  private late: ReturnType<typeof setTimeout> | undefined;
  private leaves: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private origin: () => string,
    private quiet = false,
  ) {}

  /** Out of sight, but in the window and as large as it will be. A browser hardly draws a frame that is outside of it. */
  private park() {
    let park = document.getElementById("live-frames");
    if (!park) {
      park = Object.assign(document.createElement("div"), { id: "live-frames", ariaHidden: "true", inert: true });
      park.style.cssText = "position:fixed;inset:0;overflow:hidden;opacity:0;pointer-events:none;z-index:-1";
      document.body.append(park);
    }
    return park;
  }

  private change(next: Partial<Shown>) {
    this.shown = { ...this.shown, ...next };
    this.tell?.();
  }

  private onMessage = ({ source, origin, data }: MessageEvent) => {
    if (!this.frame || source !== this.frame.contentWindow || origin !== this.origin() || !data) return;
    if (data.hello) {
      this.hears = true;
      if (!this.shown.drawn) this.ask();
    }
    this.hear?.(data);
    if (typeof data.height === "number") this.change({ height: Math.min(1200, Math.ceil(data.height)) });
    if (typeof data.swipe?.dx === "number") this.place?.dispatchEvent(new CustomEvent("plain:swipe", { bubbles: true, detail: data.swipe }));
    if ("menu" in data) this.change({ menu: data.menu ?? undefined });
    /* The page broke. It hears the next thing all the same. */
    if (data.failed) {
      clearTimeout(this.late);
      this.change({ drawn: false, failed: true });
    }
    if (data.drawn && data.drawn === this.item?.live && !(this.item?.part && data.dressed === false)) {
      clearTimeout(this.late);
      this.change({ drawn: true, failed: false });
    }
    /* Escape that nothing in there had a use for closes the dialog around it. */
    if (data.key === "Escape" && this.place) this.place.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  };

  private ask() {
    if (!this.hears || !this.item) return;
    const { live, mode, part, outside } = this.item;
    this.frame?.contentWindow?.postMessage({ open: live, mode: mode ?? null, ...(outside !== undefined && { outside }), ...(part && { look: lookOf(this.place ?? document.documentElement) }) }, this.origin());
  }

  pick(value: string) {
    this.frame?.contentWindow?.postMessage({ pick: value }, this.origin());
  }

  /** Something for the page that is there. One that is not there yet says when it can hear. */
  say(what: object) {
    if (this.hears) this.frame?.contentWindow?.postMessage(what, this.origin());
  }

  private wait() {
    clearTimeout(this.late);
    this.late = setTimeout(() => this.change({ failed: true }), LATE);
  }

  private address() {
    const { live, mode } = this.item!;
    return `${this.origin()}${live}${mode ? `${live.includes("?") ? "&" : "?"}mode=${mode}` : ""}`;
  }

  /** Starts the frame on its item. */
  private start(place: HTMLElement) {
    const frame = document.createElement("iframe");
    frame.allow = ALLOWS;
    frame.name = LIVE;
    frame.style.cssText = "display:block;border:0;width:1440px;height:900px";
    frame.src = this.address();
    this.hears = false;
    frame.onload = () =>
      setTimeout(
        () => {
          if (this.hears || this.frame !== frame) return;
          /* Plain Pro on your own computer (pnpm dev:pro) is only its pages, which say nothing. */
          clearTimeout(this.late);
          this.change(this.quiet ? { drawn: true, failed: false, height: 800 } : { failed: true });
        },
        this.quiet ? 500 : SILENT,
      );
    this.frame = frame;
    window.addEventListener("message", this.onMessage);
    place.append(frame);
  }

  private move(to: HTMLElement) {
    const { frame } = this;
    if (!frame || frame.parentElement === to) return;
    try {
      /* Keeps the page in it running. */
      (to as HTMLElement & { moveBefore: (node: Node, before: null) => void }).moveBefore(frame, null);
    } catch {
      /* Where the browser can't, it loads again on the way to its place, from files that are here by now. A frame that goes away needs no last load. */
      this.hears = false;
      if (to === this.place) to.append(frame);
      else this.end();
      this.change({ drawn: false });
    }
  }

  private end() {
    clearTimeout(this.late);
    window.removeEventListener("message", this.onMessage);
    this.frame?.remove();
    this.frame = undefined;
    this.item = undefined;
  }

  private open(item: LiveItem) {
    const same = this.item?.live === item.live;
    if (same && this.item?.mode === item.mode && this.item?.outside === item.outside && !this.item?.part === !item.part) return;
    this.item = item;
    if (!same) {
      this.shown = { ...this.shown, drawn: false, failed: false, menu: undefined };
      this.wait();
    }
    /* Local pages have no message listener. The saved theme can arrive before the first load. */
    if (this.quiet && !this.hears && this.frame) this.frame.contentWindow?.location.replace(this.address());
    else this.ask();
  }

  /** Gets something ready that is likely opened next. Never while someone looks at another one. */
  warm(item: LiveItem, hear?: (data: Heard) => void) {
    if (this.place || saves()) return;
    this.hear = hear;
    this.leaveLater();
    if (this.frame) return this.open(item);
    this.item = item;
    this.shown = NOTHING;
    this.wait();
    this.start(this.park());
  }

  private leaveLater() {
    clearTimeout(this.leaves);
    this.leaves = setTimeout(() => !this.place && this.end(), KEPT);
  }

  /** Shows it in this place, until the answer is called. */
  show(place: HTMLElement, item: LiveItem, tell: () => void, hear?: (data: Heard) => void) {
    clearTimeout(this.leaves);
    this.place = place;
    this.tell = tell;
    this.hear = hear;
    /* What went wrong out of sight gets another try. */
    if (this.shown.failed) this.end();
    if (this.frame) {
      this.move(place);
      this.open(item);
    } else {
      this.item = item;
      this.shown = NOTHING;
      this.wait();
      this.start(place);
    }
    tell();
    return () => {
      /* The next page can have taken it already. */
      if (this.place !== place) return;
      this.place = undefined;
      this.tell = undefined;
      this.hear = undefined;
      /* The frame keeps the keyboard where it goes, and then nothing on the page would get it back. */
      if (document.activeElement === this.frame) this.frame?.blur();
      this.move(this.park());
      this.leaveLater();
    };
  }

  /** The next thing in the same place. */
  next(place: HTMLElement, item: LiveItem) {
    if (this.place !== place) return;
    this.open(item);
    this.tell?.();
  }

  /** Loads it from the start. */
  again() {
    const { place, item } = this;
    if (!place || !item) return;
    this.end();
    this.item = item;
    this.wait();
    this.start(place);
    this.change(NOTHING);
  }

  now = () => this.shown;
  /** The frame, while it is in this place. */
  in = (place: HTMLElement | null) => (place && this.place === place ? this.frame : undefined);
}

const PRO = new LiveFrame(() => new URL(PRO_URL!).origin, PRO_LOCAL);
const FREE = new LiveFrame(() => window.location.origin);
export const frameFor = (pro = false) => (pro ? PRO : FREE);

/** Call it when someone rests on something that opens a preview, or presses it. The preview then loads before the click. */
export function warm(item: LiveItem, hear?: (data: Heard) => void) {
  if (!item.pro || PRO_URL) frameFor(item.pro).warm(item, hear);
}
