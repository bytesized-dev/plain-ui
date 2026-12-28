"use client"

import { ParleyShortcuts } from "@/components/parley/blocks/shortcuts"

/** The keys that work in the app. It loads when someone asks for it. */
export default function ShortcutsWindow({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const mac = /mac|iphone|ipad/i.test(navigator.userAgent)
  const ctrl = mac ? "⌘" : "Ctrl"
  return (
    <ParleyShortcuts
      open={open}
      onOpenChange={onOpenChange}
      groups={[
        { title: "Everywhere", keys: [{ keys: [ctrl, "K"], does: "Search" }, { keys: [ctrl, "/"], does: "These shortcuts" }, { keys: ["Esc"], does: "Close what is open" }] },
        { title: "While you build a form", keys: [{ keys: [ctrl, "Z"], does: "Undo" }, { keys: [ctrl, "Shift", "Z"], does: "Do it again" }, { keys: [mac ? "⌥" : "Alt", "↑"], does: "Move a question up" }, { keys: [mac ? "⌥" : "Alt", "↓"], does: "Move a question down" }, { keys: ["Enter"], does: "Add a choice, from the one before it" }] },
        { title: "In a form", keys: [{ keys: ["A"], does: "Pick the first answer, B the second" }, { keys: ["Enter"], does: "Go on" }] },
        { title: "In a comment", keys: [{ keys: [ctrl, "Enter"], does: "Send it" }] },
      ]}
    />
  )
}
