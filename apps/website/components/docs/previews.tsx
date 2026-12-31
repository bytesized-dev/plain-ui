import { SearchIcon } from "@/components/icons/search";
import type { Preview } from "@/lib/docs/types";

/* A small drawing of each density token. */
const DENSITY: Record<string, React.ReactNode> = {
  "--control": <span className="h-3.5 w-5 rounded-pill border border-ink-3" />,
  "--row": (
    <span className="grid w-5 gap-1">
      <span className="h-px bg-ink-3" />
      <span className="h-px bg-ink-3" />
      <span className="h-px bg-ink-3" />
    </span>
  ),
  "--nav": <span className="h-2.5 w-5 rounded-[3px] bg-ink-3" />,
  "--fs-ui": <span className="text-[length:var(--fs-ui)] font-medium">Aa</span>,
};

/** What a token row has in its tile, and how the tile differs from the usual one. */
export function preview(p: Preview): { preview: React.ReactNode; previewClassName?: string; previewStyle?: React.CSSProperties } {
  switch (p.kind) {
    case "colour":
      return {
        preview: p.text ? <span className="text-[15px] font-semibold">Aa</span> : null,
        previewClassName: p.text ? undefined : "border-line-strong",
        previewStyle: p.text ? { color: `var(${p.token})` } : { background: `var(${p.token})` },
      };
    /* A dot that crosses its track when the row is hovered, at that speed. */
    case "travel":
      return {
        preview: (
          <span className="relative h-1 w-6 rounded-full bg-line-strong">
            <span
              className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-ink transition-transform group-hover/token:translate-x-4 motion-reduce:transition-none"
              style={{ transitionDuration: `${p.ms}ms`, transitionTimingFunction: "var(--motion-out)" }}
            />
          </span>
        ),
      };
    case "curve":
      return {
        preview: (
          <svg viewBox="0 0 32 32" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={p.d} />
          </svg>
        ),
      };
    case "press":
      return {
        preview: p.small ? (
          <span className="size-3.5 rounded-[4px] bg-ink transition-transform duration-(--motion-fast) ease-plain group-hover/token:scale-(--motion-press-sm)" />
        ) : (
          <span className="h-3.5 w-5 rounded-pill bg-ink transition-transform duration-(--motion-fast) ease-plain group-hover/token:scale-(--motion-press)" />
        ),
      };
    case "shadow":
      return { preview: <span className={`size-5 rounded-md border border-line bg-surface ${p.cls}`} />, previewClassName: "bg-canvas" };
    case "layer":
      return {
        preview: (
          <span className="relative block size-6">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`absolute size-3.5 rounded-[4px] border ${i === p.at ? "border-ink bg-ink" : "border-ink-3 bg-surface"}`} style={{ left: i * 5, top: i * 5, zIndex: i }} />
            ))}
          </span>
        ),
      };
    case "font":
      return { preview: <span className={p.mono ? "font-mono text-[14px]" : "text-[17px] font-semibold tracking-[-0.02em]"}>{p.sample}</span> };
    case "weight":
      return {
        preview: (
          // eslint-disable-next-line shadcn/no-inline-styles -- the preview shows the weight the slider is at
          <span className="text-[16px]" style={{ fontWeight: Number(p.weight) }}>
            Aa
          </span>
        ),
      };
    case "space":
      return { preview: <span className="h-4 rounded-[2px] bg-ink-3" style={{ width: p.px }} /> };
    case "density":
      return { preview: DENSITY[p.token] };
    case "radius":
      return { preview: <span className={`size-6 translate-x-1.5 translate-y-1.5 border-t-2 border-l-2 border-ink ${p.cls}`} /> };
    case "icon":
      return { preview: <SearchIcon style={{ width: p.px, height: p.px }} /> };
    case "focus":
      return { preview: <span className={`h-3.5 w-5 border border-line bg-surface ${p.sample}`} /> };
  }
}
