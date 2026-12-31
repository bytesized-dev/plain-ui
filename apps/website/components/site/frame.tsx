import { cn } from "@/lib/utils";

/* Every page draws with this file, so it stays free of motion. Section, which fades in, is in section.tsx. */

/** How wide the site gets. A window larger than this has empty sides. */
export const WIDTH = "mx-auto w-full max-w-[1440px]";

/** The same with the room at the sides. The bar, the lists and the footer share it, so they line up. */
export const GUTTER = `${WIDTH} px-5 sm:px-8 lg:px-6`;

/** A column in the middle, for what is read or compared and gets worse when it is wider: prices, Pro, the account and the parts of the home page. */
export const COLUMN = "mx-auto w-full max-w-[1392px]";

/** Pictures of whole pages, three in a row at most. Two and three both divide the twelve that the library shows at once. */
export const PICTURES = "grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-3";
/** The same for a list in the app shell, which goes by the room beside the sidebar and not by the window. Its parent is a `@container`. */
export const GALLERY = "grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 @4xl:grid-cols-3";
/** How wide one of them is, so it downloads the right copy. */
export const PICTURE_SIZES = "(min-width: 1440px) 453px, (min-width: 1024px) 32vw, 47vw";

/** Section title in two tones: the claim in ink, the detail in grey. */
export function Heading({ title, detail, className }: { title: string; detail?: string; className?: string }) {
  return (
    <h2 className={cn("max-w-[820px] text-[clamp(24px,2.8vw,34px)] leading-[1.15] font-semibold tracking-[-0.025em] text-balance", className)}>
      {title} {detail && <span className="text-ink-2">{detail}</span>}
    </h2>
  );
}

/** Inline code in prose. */
export function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-fill px-1.5 py-px font-mono text-[0.86em] wrap-break-word text-ink sm:whitespace-nowrap">{children}</code>;
}
