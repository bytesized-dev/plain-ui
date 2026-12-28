import * as React from "react"

import { cn } from "@/lib/utils"
import { CircleAlertIcon } from "@/components/icons/circle-alert"
import { InfoIcon } from "@/components/icons/info"
import { TriangleAlertIcon } from "@/components/icons/triangle-alert"

const tones = {
  info: { box: "bg-(--tint)", icon: <InfoIcon className="text-(--tint-ink)" /> },
  warn: { box: "bg-warn/12", icon: <TriangleAlertIcon className="text-warn-ink" /> },
  danger: { box: "bg-danger/10", icon: <CircleAlertIcon className="text-danger-ink" /> },
}

/** Something the page has to say, with a button when there is something to do about it. */
function ParleyNotice({ tone = "info", title, action, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { tone?: keyof typeof tones; title?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] px-4 py-3 text-ink", tones[tone].box, className)} {...props}>
      <span aria-hidden className="mt-0.5 self-start [&_svg]:size-4">
        {tones[tone].icon}
      </span>
      <div className="min-w-0 flex-1 basis-48 leading-snug">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-[13.5px] text-ink-2">{children}</div>}
      </div>
      {action}
    </div>
  )
}

export { ParleyNotice }
