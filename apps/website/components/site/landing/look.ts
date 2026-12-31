/* What the parts of the landing page, Pro and Pricing share, so the three are one set. Plain strings, so the server and the browser can both use them. */

/** The room at the sides, and a column of 1184px between them. */
export const SIDES = "mx-auto w-full max-w-[1248px] px-4 sm:px-8";
/** The room above a part of the page. The next part brings its own. */
export const ROOM = "pt-[76px] pb-0 sm:pt-[120px] sm:pb-0";
/** The first words of a page. */
export const HELLO = "text-[clamp(34px,3.6vw,52px)] leading-[1.04] font-medium tracking-[-0.045em] text-balance";
export const TITLE = "text-[clamp(28px,2.8vw,40px)] leading-[1.1] font-medium tracking-[-0.04em] text-balance";
export const TEXT = "text-[15px] leading-[1.55] text-pretty text-ink-2 sm:text-[17px]";
/** The title on a card in a colour. */
export const CARD_TITLE = "text-[24px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[26px]";
/** The name and the line at the end of a card. */
export const NAME = "text-[18px] leading-[1.25] font-semibold tracking-[-0.025em]";
export const LINE = "mt-1.5 max-w-[540px] text-[14px] leading-[22px] text-ink-2";

export const PILL = "inline-flex h-11 items-center justify-center gap-2 rounded-full border px-5 text-[14px] leading-none font-medium transition-[background-color,scale] active:scale-[0.98] focus-ring";
export const PILL_SMALL = "inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-[14px] leading-none font-medium transition-[background-color,scale] active:scale-[0.98] focus-ring";
export const SOLID = "border-transparent bg-ink text-page hover:bg-ink/85";
export const GLASS = "border-line bg-fill/70 text-ink hover:bg-fill";
