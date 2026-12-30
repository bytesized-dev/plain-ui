"use client"

import { SwipeRow } from "@/components/ui/swipe-row"

export function OneMessage() {
  return (
    <SwipeRow
      messages={[{ id: "1", from: { name: "Ana Ruiz", src: "/people/ana.webp" }, subject: "Glaze order", text: "It ships on Monday", when: "10:02", unread: true }]}
      onAction={() => {}}
      onUndo={() => {}}
    />
  )
}

export function ActionFails() {
  return (
    <SwipeRow
      messages={[{ id: "1", from: { name: "Femi Ade", src: "/people/femi.webp" }, subject: "New studio hours", text: "We open at ten from now on", when: "Tue" }]}
      onAction={async () => ({ error: "You are offline. It is still in your inbox." })}
    />
  )
}
