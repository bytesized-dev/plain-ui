"use client"

import { PhotoViewer } from "@/components/ui/photo-viewer"

export default function PhotoViewerDemo() {
  return (
    <PhotoViewer
      photos={[
        { id: "1", src: "/photos/pin-cities-2.webp", alt: "A white church with a blue dome", name: "Old town" },
        { id: "2", src: "/photos/pin-fruit-1.webp", alt: "Cut blood oranges", name: "Blood oranges" },
        { id: "3", src: "/photos/gallery-door.webp", alt: "A blue door in a yellow wall", name: "Blue door" },
        { id: "4", src: "/photos/pin-bikes-2.webp", alt: "A bicycle against a wall", name: "Morning ride" },
        { id: "5", src: "/photos/pin-forests-2.webp", alt: "A forest in autumn from above", name: "Autumn" },
        { id: "6", src: "/photos/pin-cats-2.webp", alt: "A cat with long hair", name: "Miso" },
      ]}
    />
  )
}
