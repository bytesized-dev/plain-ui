"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* The photos of the sample, in `public/`. They don't come with an install, so change them to yours. The picker leaves out what is not there. */
const PARLEY_ART = [
  ["wheel", "Hands at the wheel"], ["clay", "Hands shaping clay"], ["jars", "Clay jars"], ["mugs", "Cups on a table"],
  ["leaves", "Leaves"], ["lake", "A lake"], ["pier", "The sea"], ["dusk", "A beach at dusk"],
].map(([name, label]) => ({ id: `/samples/parley/${name}.webp`, label }))

/**
 * A picture of a form, by its address. It fills its box. One that does not load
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
  /* "art:" was the start of the name of a drawing. There are none any more. */
  if (!src || lost === src || src.startsWith("art:")) return <span hidden data-lost />
  // eslint-disable-next-line @next/next/no-img-element -- a picture of your own, from any address
  return <img ref={picture} src={src} alt={alt} onError={() => setLost(src)} className={cn("size-full object-cover", className)} />
}

/** For the box around a picture: it goes when the picture did not load. */
const lostBox = "has-[[data-lost]]:hidden"

export { lostBox, PARLEY_ART, ParleyArt }
