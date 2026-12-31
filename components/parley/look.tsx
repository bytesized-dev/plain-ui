"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TooltipProvider } from "@/components/ui/tooltip"

/*
 * The look of Parley: Plain's tokens set again, in light and in dark, in the
 * colours its sign in page starts with. A page takes it from <ParleyLook>. A
 * popup is drawn at the end of the page, outside of it, so the menus, dialogs
 * and tooltips of Parley carry `parleyLook` themselves.
 *
 * To give the product a colour of your own, change --brand, --brand-ink,
 * --tint and --tint-ink, in light and in dark. --stage is the dark panel the
 * pages lie beside.
 */
const parleyLook = [
  "[font-family:-apple-system,system-ui,'Segoe_UI',Roboto,'Helvetica_Neue',Arial,sans-serif] text-ink",
  /* light */
  "[--canvas:#f7f6f8] [--page:#ffffff] [--surface:#ffffff] [--field:#ffffff] [--fill:#f1eff2] [--hover:#ebe8ec] [--raised:#ffffff] [--stage:#2a222b]",
  "[--ink:#2f2631] [--ink-2:#635a66] [--ink-3:#746b77] [--line:#e6e2e7] [--line-soft:#efecf0] [--line-strong:#d8d3da] [--line-field:#948b97] [--edge:#8d8490]",
  "[--brand:#8a3fa8] [--brand-ink:#ffffff] [--focus:#9a4dba] [--tint:#f5ebf9] [--tint-ink:#74318f]",
  "[--ok:#2f8a4d] [--ok-ink:#226b3a] [--warn:#b3780f] [--warn-ink:#7c5200] [--danger:#ce5d55] [--danger-ink:#a03228] [--danger-fill:#b23a30]",
  "[--elev-card:none] [--elev-raised:0_0_0_1px_#ddd8df,0_1px_2px_rgb(42_34_43/0.08)] [--elev-pop:0_14px_36px_-8px_rgb(42_34_43/0.24),0_1px_4px_rgb(42_34_43/0.08)] [--overlay:rgb(42_34_43/0.45)]",
  "[--kind-write:#dbe8fe] [--kind-write-ink:#1e4a87] [--kind-pick:#eadcf7] [--kind-pick-ink:#69308d] [--kind-rate:#d3eedb] [--kind-rate-ink:#1d5f33] [--kind-reach:#fbe6c1] [--kind-reach-ink:#744700] [--kind-show:#fbdce3] [--kind-show-ink:#8c2644] [--kind-pay:#cdedeb] [--kind-pay-ink:#125a57]",
  /* dark */
  "dark:[--canvas:#1c161d] dark:[--page:#141015] dark:[--surface:#211a22] dark:[--field:#19141a] dark:[--fill:#2b232c] dark:[--hover:#362d37] dark:[--raised:#443a46] dark:[--stage:#211a22]",
  "dark:[--ink:#f4f1f5] dark:[--ink-2:#c0b8c3] dark:[--ink-3:#a29aa5] dark:[--line:#352c37] dark:[--line-soft:#292129] dark:[--line-strong:#483d4a] dark:[--line-field:#857b88] dark:[--edge:#857b88]",
  "dark:[--brand:#dba3f0] dark:[--brand-ink:#24162a] dark:[--focus:#dba3f0] dark:[--tint:#3b2943] dark:[--tint-ink:#e8c6f6]",
  "dark:[--ok:#6cc487] dark:[--ok-ink:#8fd6a4] dark:[--warn:#e0ae4b] dark:[--warn-ink:#ebc274] dark:[--danger:#ee8c80] dark:[--danger-ink:#f5aba1] dark:[--danger-fill:#b23a30]",
  "dark:[--elev-raised:0_0_#0000] dark:[--elev-pop:0_18px_44px_-8px_rgb(0_0_0/0.75)] dark:[--overlay:rgb(0_0_0/0.62)]",
  "dark:[--kind-write:#1f3350] dark:[--kind-write-ink:#a9cdfb] dark:[--kind-pick:#402b4b] dark:[--kind-pick-ink:#e8c6f6] dark:[--kind-rate:#1f3a29] dark:[--kind-rate-ink:#9adcae] dark:[--kind-reach:#42320f] dark:[--kind-reach-ink:#f0cb80] dark:[--kind-show:#482430] dark:[--kind-show-ink:#f7b3c4] dark:[--kind-pay:#17393a] dark:[--kind-pay-ink:#8edad6]",
  /* sizes, the same in both */
  "[--radius:10px] [--card-radius:16px] [--control:38px] [--fs-ui:14px]",
  /* the names a few parts of the kit read their colours from */
  "[--popover:var(--surface)] [--popover-foreground:var(--ink)] [--primary:var(--ink)] [--primary-foreground:var(--page)] [--ring:var(--brand)] [--border:var(--line)] [--switch-off:var(--edge)]",
].join(" ")

/** On the dark panel, in light and in dark: the words and the lines that read well there. */
const stageLook =
  "bg-(--stage) text-ink [--ink:#f4f1f5] [--ink-2:#c9c1cc] [--ink-3:#a8a0ab] [--line:rgb(255_255_255/0.12)] [--line-strong:rgb(255_255_255/0.22)] [--fill:rgb(255_255_255/0.08)] [--hover:rgb(255_255_255/0.1)] [--raised:rgb(255_255_255/0.15)] [--page:#2a222b] [--surface:#362c38] [--brand:#dba3f0] [--brand-ink:#24162a] [--focus:#dba3f0] [--tint:#4a3454] [--tint-ink:#ecd0f8] [--elev-raised:none]"

/** Goes around a page or a part, and gives it the look of Parley. */
function ParleyLook({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <TooltipProvider>
      <div data-look="parley" className={cn(parleyLook, "bg-page text-[length:var(--fs-ui)] antialiased", className)} {...props} />
    </TooltipProvider>
  )
}

export { ParleyLook, parleyLook, stageLook }
