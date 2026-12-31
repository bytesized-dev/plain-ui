"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* The photos of the sample, in `public/`, and the pattern of the app. The photos don't come with an install, so change them to yours. The picker leaves out what is not there. */
const PHOTOS = [
  ["wheel", "Hands at the wheel"], ["clay", "Hands shaping clay"], ["jars", "Clay jars"], ["mugs", "Cups on a table"],
  ["leaves", "Leaves"], ["lake", "A lake"], ["pier", "The sea"], ["dusk", "A beach at dusk"],
].map(([name, label]) => ({ id: `/samples/parley/${name}.webp`, label }))
const PARLEY_ART = [...PHOTOS, { id: "art:tiles", label: "Tiles" }]

const COLORS = ["#b05fce", "#e8b86a", "#f3e7f7", "#b05fce", "#f3e7f7"]

/** The pattern of the app, for a page with nothing on it yet. */
function Tiles({ alt, className }: { alt: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={cn("block size-full", className)}>
      <rect width="200" height="150" fill="#2a222b" />
      {Array.from({ length: 12 }, (_, n) => {
        const x = (n % 4) * 50
        const y = Math.floor(n / 4) * 50
        const shapes = [`M${x} ${y}A50 50 0 0 1 ${x + 50} ${y + 50}H${x}Z`, `M${x + 50} ${y}A50 50 0 0 0 ${x} ${y + 50}H${x + 50}Z`, `M${x} ${y}H${x + 50}A50 50 0 0 1 ${x} ${y + 50}Z`]
        return <path key={n} d={shapes[n % 3]} fill={COLORS[n % 5]} />
      })}
    </svg>
  )
}

/**
 * A picture of a form, by its address, or "art:tiles" for the pattern of the app. It fills its box. One that does not load
 * leaves a hidden `data-lost`, so the box around it can go too: put `lostBox` on
 * it. The page then looks as it does without a picture.
 */
function ParleyArt({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  const [lost, setLost] = React.useState("")
  const picture = React.useRef<HTMLImageElement>(null)
  /* It can fail before React listens. */
  React.useEffect(() => {
    if (picture.current?.complete && !picture.current.naturalWidth) setLost(src)
  }, [src])
  if (src === "art:tiles") return <Tiles alt={alt} className={className} />
  /* A form from before can still have the name of a drawing that is gone. */
  if (!src || lost === src || src.startsWith("art:")) return <span hidden data-lost />
  // eslint-disable-next-line @next/next/no-img-element -- a picture of your own, from any address
  return <img ref={picture} src={src} alt={alt} onError={() => setLost(src)} className={cn("size-full object-cover", className)} />
}

/** For the box around a picture: it goes when the picture did not load. */
const lostBox = "has-[[data-lost]]:hidden"

export { lostBox, PARLEY_ART, ParleyArt }
