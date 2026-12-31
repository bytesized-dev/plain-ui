import Link from "next/link";

import { CheckIcon } from "@/components/icons/check";
import { Get } from "@/components/site/pricing";
import { BySale } from "@/components/site/sale";
import { ICONS } from "@/lib/icons";
import { COUNT } from "@/lib/catalog";
import { ON_SALE, PRICE, REFUND_DAYS, SALE } from "@/lib/pricing";
import { HAS_SALE } from "@/lib/sale";
import { APP_SCREEN_COUNT, FREE_APPS, FREE_APP_COUNT, PAID_PRODUCTS, PRO_SCREENS } from "@/lib/pro";
import { SCREEN_COUNT } from "@/lib/screens";
import { cn } from "@/lib/utils";

import { GLASS, PILL } from "./look";

function Points({ points, className }: { points: string[]; className?: string }) {
  return (
    <ul role="list" className={cn("grid gap-2.5 text-[15px] leading-[22px]", className)}>
      {points.map((point) => (
        <li key={point} className="flex items-center gap-2.5">
          <span className="ld-tick">
            <CheckIcon play="none" />
          </span>
          {point}
        </li>
      ))}
    </ul>
  );
}
const Sum = ({ price, per, className }: { price: React.ReactNode; per: string; className?: string }) => (
  <p className={cn("flex items-baseline gap-2 tabular-nums", className)}>
    <span className="leading-none font-medium tracking-[-0.055em]">${price}</span>
    <span className="text-[15px] tracking-normal opacity-90">{per}</span>
  </p>
);

/** Says after how many years paying yearly has cost more. It follows the prices, so a sale changes it too. */
function onceIsLess(once: number) {
  const years = Math.floor(once / PRICE.yearly) + 1;
  return `Paying once costs less than ${years === 1 ? "one year" : `${["two", "three", "four", "five"][years - 2] ?? years} years`} of yearly.`;
}

/** What it costs, on the landing page. Every number is from lib/pricing.ts and from the lists, as on the pricing page. */
export function Price() {
  const card = "ld-plan-card flex flex-col rounded-[20px] p-6";
  return (
    <div data-prices>
      <ul role="list" className="mx-auto grid max-w-[440px] gap-5 lg:max-w-[972px] lg:grid-cols-[1fr_1.12fr_1fr] lg:items-end lg:gap-8">
        <li data-tone={1} className={cn(card, "lg:min-h-[396px]")}>
          <h3 className="text-[17px] font-semibold tracking-[-0.02em]">Plain UI</h3>
          <Sum price={0} per="for good" className="mt-5 text-[44px]" />
          <p className="mt-2.5 text-[14px] text-ink-2">Also for products you sell.</p>
          <Points points={[`${FREE_APPS.length} whole app, with ${FREE_APP_COUNT.screens} screens`, `${SCREEN_COUNT} more screens to mix in`, `${COUNT + FREE_APP_COUNT.components} components`, `${ICONS.length} icons`, "No account needed"]} className="mt-6 mb-8" />
          <Link href="/docs/installation" className={cn(PILL, GLASS, "mt-auto w-full flex-none")}>
            Get started
          </Link>
        </li>
        <li className={cn(card, "ld-plan-main dark max-lg:order-first lg:min-h-[432px]")}>
          <p className="flex items-center justify-between gap-3">
            <b className="text-[17px] font-semibold tracking-[-0.02em]" role="heading" aria-level={3}>
              Pro, once
            </b>
            {HAS_SALE && <span className="rounded-full bg-white/10 px-3 py-1 text-[13px] font-medium sale-over:hidden">{SALE.name}</span>}
          </p>
          <div className="mt-5 flex items-end gap-3.5">
            <Sum price={<BySale sale={SALE.price} normal={PRICE.full} />} per="once" className="text-[62px]" />
            {HAS_SALE && (
              <s className="mb-1 text-[20px] font-medium tracking-[-0.03em] text-ink-2 sale-over:hidden">
                <span className="sr-only">Full price </span>${PRICE.full}
              </s>
            )}
          </div>
          <p className="mt-2.5 text-[14px] text-ink-2"><BySale sale={`Until ${SALE.day}. `} />Nothing renews.</p>
          <Points points={[`${PAID_PRODUCTS.length} whole apps, with ${APP_SCREEN_COUNT} screens`, `${PRO_SCREENS.length} more screens to mix in`, "Every future update"]} className="mt-6 mb-8" />
          <div className="mt-auto">
            <Get plan="once" className="h-11 rounded-full border-0 text-[14px] bg-ink text-page hover:bg-ink/90" />
          </div>
        </li>
        <li data-tone={0} className={cn(card, "lg:min-h-[396px]")}>
          <h3 className="text-[17px] font-semibold tracking-[-0.02em]">Pro, yearly</h3>
          <Sum price={PRICE.yearly} per="a year" className="mt-5 text-[44px]" />
          <p className="mt-2.5 text-[14px] text-ink-2">Renews each year.</p>
          <Points points={["Everything in Pro", "Updates while it runs", "Keep the code if you stop"]} className="mt-6 mb-8" />
          <div className="mt-auto">
            <Get plan="yearly" under="text-ink-2" className={cn(PILL, GLASS, "w-full")} />
          </div>
        </li>
      </ul>
      <p className="mx-auto mt-8 max-w-[30em] text-center text-[14px] leading-[22px] text-balance text-ink-2">
        <span className="font-medium text-ink"><BySale sale={onceIsLess(SALE.price)} normal={onceIsLess(PRICE.full)} /></span> {ON_SALE && `You have ${REFUND_DAYS} days to get your money back.`}
      </p>
    </div>
  );
}
