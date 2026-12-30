"use client"

import { HoldDelete } from "@/components/ui/hold-delete"

export default function HoldDeleteDemo() {
  return (
    <HoldDelete
      items={[
        { id: "1", name: "Blood oranges.jpg", detail: "2.4 MB", picture: "/photos/pin-fruit-1.webp" },
        { id: "2", name: "Autumn from above.jpg", detail: "5.1 MB", picture: "/photos/pin-forests-2.webp" },
        { id: "3", name: "Blue door.jpg", detail: "3.8 MB", picture: "/photos/gallery-door.webp" },
        { id: "4", name: "Low tide.jpg", detail: "4.2 MB", picture: "/photos/wall-tide.webp" },
      ]}
      onDelete={() => new Promise<void>((done) => setTimeout(done, 500))}
    />
  )
}
