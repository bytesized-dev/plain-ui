import { CheckIcon } from "@/components/icons/check";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

import { Compare } from "./compare";

/*
 * What each skill is for, as a picture. The first is one request from our own test, built
 * by the same agent without the skills and with them. Never swap in a drawing there. The others are drawn with the tokens.
 */
export const SlopCompare = ({ className }: { className?: string }) => (
  <Compare
    label="Show more of the page without or with skills"
    before={{ src: "/skill-pictures/slop-without.avif", label: "Without", alt: "An invoices page on cream paper, with three equal boxes of numbers and a coloured label on every row." }}
    after={{ src: "/skill-pictures/slop-with.avif", label: "With skills", alt: "The same request with the skills. One large sum leads, and the late invoice comes first in a quiet list." }}
    width={1100}
    height={678}
    className={className}
  />
);

const Line = ({ className }: { className?: string }) => <span className={cn("block h-2 rounded-full bg-line-strong", className)} />;
const SHEET = "rounded-card border border-line bg-surface text-ink";

/** Space between two things. Every one is as high as the others, which is the point. */
const Gap = () => <span className="block h-5 bg-brand/15" />;

function Rules() {
  const field = "h-10 rounded-lg border border-line-strong bg-page";
  return (
    <div aria-hidden className={cn(SHEET, "relative w-[270px] px-7 py-5 shadow-pop")}>
      <span className="absolute inset-y-0 left-7 border-l border-dashed border-brand/60" />
      <span className="absolute inset-y-0 right-7 border-l border-dashed border-brand/60" />
      <p className="pl-2.5 text-[15px] leading-5 font-medium">New client</p>
      <Gap />
      <div className={field} />
      <Gap />
      <div className={field} />
      <Gap />
      <div className="h-10 rounded-lg bg-ink" />
    </div>
  );
}

function States() {
  const box = cn(SHEET, "flex h-[104px] flex-col justify-center gap-2.5 px-4 text-[13px]");
  const button = "w-fit rounded-pill bg-fill px-2.5 py-1 text-[12px]";
  return (
    <div aria-hidden className="grid w-full max-w-[330px] grid-cols-2 gap-3">
      <div className={box}>
        <Line />
        <Line className="w-4/5" />
        <Line className="w-1/2" />
      </div>
      <div className={box}>
        No clients yet
        <span className={button}>Add one</span>
      </div>
      <div className={box}>
        Could not load
        <span className={button}>Try again</span>
      </div>
      <div className={box}>
        <span className="flex items-center gap-2">
          <CheckIcon play="none" className="size-4 text-brand" />
          Saved
        </span>
        <span className={button}>Undo</span>
      </div>
    </div>
  );
}

function Phone({ className, focus }: { className?: string; focus?: boolean }) {
  return (
    <div className={cn("h-[270px] w-[158px] rounded-4xl border border-line-strong bg-page px-3.5 pt-6 text-ink shadow-pop", className)}>
      <p className="text-[14px] font-medium">Your order</p>
      <div className="mt-4 grid gap-2.5">
        <Line />
        <Line className="w-3/4" />
        <Line className="w-1/2" />
      </div>
      <span className={cn("mt-7 grid h-9 place-items-center rounded-pill bg-ink text-[13px] font-medium text-page", focus && "outline-2 outline-offset-2 outline-brand")}>Pay</span>
    </div>
  );
}

const Try = () => (
  <div aria-hidden className="relative flex items-start gap-3 max-sm:scale-[0.84]">
    <Phone className="light" />
    <Phone className="dark mt-9" focus />
    <Kbd className="absolute right-3 bottom-[-9px] h-8 border border-line bg-surface px-3 text-[13px] text-ink shadow-pop max-sm:right-1">Tab</Kbd>
  </div>
);

/** By the id of the skill in lib/skills.ts. */
export const SKILL_ART: Record<string, React.ReactNode> = {
  "kill-ai-slop": <SlopCompare className="w-full rounded-card border border-line" />,
  "design-rules": <Rules />,
  "build-a-screen": <States />,
  "test-like-a-real-user": <Try />,
};
