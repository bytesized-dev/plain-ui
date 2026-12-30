"use client"

import { SwipeRow } from "@/components/ui/swipe-row"

export default function SwipeRowDemo() {
  return (
    <SwipeRow
      messages={[
        { id: "1", from: { name: "Priya Nair", src: "/people/priya.webp" }, subject: "Kiln is booked", text: "We have it from Friday noon until Sunday", when: "9:41", unread: true },
        { id: "2", from: { name: "Theo Blanc", src: "/people/theo.webp" }, subject: "Invoice 2041", text: "Paid this morning, thank you", when: "8:20", unread: true },
        { id: "3", from: { name: "Lena Kroll", src: "/people/lena.webp" }, subject: "Photos of the bowls", text: "The light was perfect, see what you think", when: "Mon" },
        { id: "4", from: { name: "Sam Ortiz", src: "/people/sam.webp" }, subject: "Lunch on Thursday?", text: "The place by the river has a table", when: "Sun" },
      ]}
      onAction={() => new Promise<void>((done) => setTimeout(done, 400))}
      onUndo={() => {}}
    />
  )
}
