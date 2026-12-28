import { initials } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

const sizes = { sm: "size-7 text-[11px]", md: "size-9 text-[13px]", lg: "size-14 text-[19px]" }

/** The picture of a person, or their initials. */
function ParleyAvatar({ name, src, size = "md", className }: { name: string; src?: string; size?: keyof typeof sizes; className?: string }) {
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-(--tint) font-semibold text-(--tint-ink) select-none", sizes[size], className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials(name) || "?"}
    </span>
  )
}

export { ParleyAvatar }
