"use client";

import { useEffect, useRef, useState } from "react";

import { CALM_CLASS, calmStyle, textColor, textStyles, type GradientLook, type GradientText } from "@/lib/gradients";
import { cn } from "@/lib/utils";

type Write = (some: Partial<GradientText>) => void;
/** What is held: the whole box, one of its sides, or a corner. Each is where it is, from the middle. */
type Part = readonly [x: -1 | 0 | 1, y: -1 | 0 | 1];
type Held = { part: Part; from: { x: number; y: number }; box: { left: number; top: number; width: number; height: number }; room: { width: number; height: number }; size: number; moved: boolean; on?: HTMLElement };

const HANDLES: { part: Part; className: string }[] = [
  { part: [-1, -1], className: "-top-3 -left-3 cursor-nwse-resize" },
  { part: [1, -1], className: "-top-3 -right-3 cursor-nesw-resize" },
  { part: [-1, 1], className: "-bottom-3 -left-3 cursor-nesw-resize" },
  { part: [1, 1], className: "-right-3 -bottom-3 cursor-nwse-resize" },
  { part: [-1, 0], className: "top-1/2 -left-3 -translate-y-1/2 cursor-ew-resize" },
  { part: [1, 0], className: "top-1/2 -right-3 -translate-y-1/2 cursor-ew-resize" },
];

/** How near an edge or the middle takes hold, in pixels. */
const NEAR = 7;
const between = (value: number, least: number, most: number) => Math.min(Math.max(value, least), most);
/** Where a box is in its room, as CSS says it for a background: 100 when it is against the far side. */
const share = (at: number, free: number) => (free < 1 ? 50 : between((at / free) * 100, 0, 100));

/** One line that is written where it stands. React leaves what is in it alone while someone types. */
function Line({ value, onWrite, editing, label, className, style }: { value: string; onWrite: (value: string) => void; editing: boolean; label: string; className: string; style: React.CSSProperties }) {
  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = line.current!;
    if (document.activeElement !== el && el.textContent !== value) el.textContent = value;
  }, [value]);
  return (
    <p
      ref={line}
      data-line={label}
      contentEditable={editing ? "plaintext-only" : undefined}
      suppressContentEditableWarning
      role={editing ? "textbox" : undefined}
      aria-label={editing ? label : undefined}
      spellCheck={false}
      onInput={(e) => onWrite(e.currentTarget.textContent ?? "")}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={cn("outline-none", className, !editing && !value.trim() && "hidden", editing && "min-h-[1em] min-w-4 cursor-text select-text")}
      style={style}
    />
  );
}

/**
 * The words on the gradient, to move and to change by hand. A press on a line writes in it. A drag moves the box, a side
 * makes it wider and a corner larger. The height always follows the words, so none is cut off.
 */
export function Words({ words, look, onWrite }: { words: GradientText; look: Pick<GradientLook, "colors">; onWrite: Write }) {
  const room = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const held = useRef<Held>(undefined);
  const [guides, setGuides] = useState<{ x?: number; y?: number }>({});
  const [editing, setEditing] = useState(false);
  const styles = textStyles(words);

  function hold(e: React.PointerEvent<HTMLElement>, part: Part) {
    if (e.button !== 0) return;
    const on = (e.target as Element).closest<HTMLElement>("[data-line]") ?? undefined;
    /* In a line that is being written the mouse picks letters. */
    if (part[0] === 0 && editing && on) return;
    e.stopPropagation();
    const inside = room.current!.getBoundingClientRect();
    const rect = box.current!.getBoundingClientRect();
    held.current = { part, on, from: { x: e.clientX, y: e.clientY }, box: { left: rect.left - inside.left, top: rect.top - inside.top, width: rect.width, height: rect.height }, room: { width: inside.width, height: inside.height }, size: words.size, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function drag(e: React.PointerEvent) {
    const now = held.current;
    if (!now) return;
    const [dx, dy] = [e.clientX - now.from.x, e.clientY - now.from.y];
    if (!now.moved && Math.hypot(dx, dy) < 4) return;
    now.moved = true;
    const { part: [sx, sy], box: was, room: all } = now;

    if (sx === 0) {
      let [left, top] = [between(was.left + dx, 0, all.width - was.width), between(was.top + dy, 0, all.height - was.height)];
      const lines: typeof guides = {};
      /* The edges and the middle take hold, unless Alt is down. */
      if (!e.altKey) {
        for (const at of [0, 0.5, 1]) {
          const x = (all.width - was.width) * at;
          const y = (all.height - was.height) * at;
          if (Math.abs(left - x) < NEAR) [left, lines.x] = [x, at * 100];
          if (Math.abs(top - y) < NEAR) [top, lines.y] = [y, at * 100];
        }
      }
      setGuides(lines);
      return onWrite({ x: share(left, all.width - was.width), y: share(top, all.height - was.height) });
    }

    /* The other side stays where it is. */
    const most = sx > 0 ? all.width - was.left : was.left + was.width;
    let width = between(was.width + dx * sx, Math.min(240, all.width), most);
    let { size } = now;
    if (sy !== 0) {
      size = between(now.size * (width / was.width), 2, 14);
      width = between(was.width * (size / now.size), Math.min(240, all.width), most);
    }
    const height = was.height * (sy === 0 ? 1 : size / now.size);
    const left = sx > 0 ? was.left : was.left + was.width - width;
    const top = sy < 0 ? was.top + was.height - height : was.top;
    onWrite({ width: (width / all.width) * 100, size, x: share(left, all.width - width), y: sy === 0 ? words.y : share(top, all.height - height) });
  }

  function letGo() {
    const now = held.current;
    held.current = undefined;
    setGuides({});
    if (!now) return;
    /* A press and no drag: write in the line that was pressed. */
    if (now.moved || now.part[0] !== 0) return;
    setEditing(true);
    requestAnimationFrame(() => {
      const line = now.on ?? box.current?.querySelector<HTMLElement>("[data-line]");
      if (!line) return;
      line.focus();
      getSelection()?.selectAllChildren(line);
    });
  }

  function key(e: React.KeyboardEvent) {
    if ((e.target as HTMLElement).isContentEditable) {
      /* Only the writing ends. The view stays open. */
      if (e.key === "Escape") {
        (e.target as HTMLElement).blur();
        box.current?.focus();
      }
      return;
    }
    const by = e.shiftKey ? 10 : 2;
    const step = { ArrowLeft: { x: words.x - by }, ArrowRight: { x: words.x + by }, ArrowUp: { y: words.y - by }, ArrowDown: { y: words.y + by } }[e.key];
    if (step) {
      e.preventDefault();
      onWrite(Object.fromEntries(Object.entries(step).map(([side, to]) => [side, between(to, 0, 100)])));
    } else if (e.key === "Enter") {
      e.preventDefault();
      setEditing(true);
      requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("[data-line]")?.focus());
    }
  }

  return (
    <div ref={room} className="absolute inset-6">
      {guides.x !== undefined && <span aria-hidden className="absolute -inset-y-6 w-px bg-brand" style={{ left: `${guides.x}%` }} />}
      {guides.y !== undefined && <span aria-hidden className="absolute -inset-x-6 h-px bg-brand" style={{ top: `${guides.y}%` }} />}
      <div
        ref={box}
        data-words
        data-escape={editing ? "" : undefined}
        role="group"
        aria-label="Words on the gradient. The arrow keys move them, Enter writes in them."
        tabIndex={0}
        onPointerDown={(e) => hold(e, [0, 0])}
        onPointerMove={drag}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onKeyDown={key}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setEditing(false)}
        className={cn("group/words absolute touch-none outline-none select-none", !editing && "cursor-move")}
        style={{ ...styles.box, color: textColor(words, look) }}
      >
        {words.calm && <span aria-hidden className={cn("pointer-events-none", CALM_CLASS)} style={calmStyle(look.colors[0])} />}
        {/* The line around it and its handles, in white with a dark edge, so they show on every colour. */}
        {/* eslint-disable-next-line shadcn/no-arbitrary-values -- white with a dark edge shows on every colour a visitor picks */}
        <span aria-hidden className="pointer-events-none absolute -inset-3 rounded-sm opacity-0 shadow-[0_0_0_1px_#fff,0_0_0_2px_rgb(0_0_0/0.35)] transition-opacity duration-(--motion-fast) group-hover/words:opacity-60 group-focus-within/words:opacity-100 group-focus/words:opacity-100" />
        <Line label="Title" value={words.title} editing={editing} onWrite={(title) => onWrite({ title })} className="leading-[1.08] tracking-[-0.03em] text-balance" style={styles.title} />
        <Line label="Text" value={words.text} editing={editing} onWrite={(text) => onWrite({ text })} className="mt-[0.8em] leading-normal opacity-85" style={styles.text} />
        {HANDLES.map(({ part, className }) => (
          <span
            key={part.join()}
            aria-hidden
            data-handle={part.join()}
            onPointerDown={(e) => hold(e, part)}
            /* Larger than it looks, for a finger. */
            className={cn("absolute grid size-6 place-items-center opacity-0 transition-opacity duration-(--motion-fast) group-focus-within/words:opacity-100 group-hover/words:opacity-100 group-focus/words:opacity-100", part[1] === 0 ? "translate-x-0" : "", className, part[0] < 0 ? "ms-[-12px]" : "me-[-12px]", part[1] < 0 && "mt-[-12px]", part[1] > 0 && "mb-[-12px]")}
          >
            {/* eslint-disable-next-line shadcn/no-arbitrary-values -- white with a dark edge shows on every colour a visitor picks */}
            <span className={cn("bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.35)]", part[1] === 0 ? "h-5 w-1.5 rounded-full" : "size-2.5 rounded-[3px]")} />
          </span>
        ))}
      </div>
    </div>
  );
}
