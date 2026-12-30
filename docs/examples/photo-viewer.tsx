"use client"

import { PhotoViewer } from "@/components/ui/photo-viewer"

export function ThreePhotos() {
  return (
    <PhotoViewer
      photos={[
        { id: "1", src: "/photos/ash-bowl.webp", alt: "A grey bowl" },
        { id: "2", src: "/photos/three-vases.webp", alt: "Three white vases" },
        { id: "3", src: "/photos/tea-set.webp", alt: "A tea set" },
      ]}
    />
  )
}

export function OtherWords() {
  return (
    <PhotoViewer
      labels={{ close: "Back to the shop", photo: (n, of) => `Picture ${n} of ${of}` }}
      photos={[
        { id: "1", src: "/photos/pin-coffee-1.webp", alt: "A cup of coffee", name: "Coffee" },
        { id: "2", src: "/photos/pin-books-2.webp", alt: "A pile of books", name: "Books" },
        { id: "3", src: "/photos/pin-plants-1.webp", alt: "A plant by a window", name: "Plants" },
      ]}
    />
  )
}
