"use client"

import { ParleyDialog } from "@/components/parley/ui/dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

type ParleyShortcut = { /** Pressed together, such as ["Ctrl", "K"]. */ keys: string[]; does: string }

/** Every key that does something, by where it works. */
function ParleyShortcuts({ open, onOpenChange, groups }: { open: boolean; onOpenChange: (open: boolean) => void; groups: { title: string; keys: ParleyShortcut[] }[] }) {
  return (
    <ParleyDialog open={open} onOpenChange={onOpenChange} title="Keyboard shortcuts" className="sm:max-w-[520px]">
      <div className="grid gap-6">
        {groups.map((group) => (
          <section key={group.title} aria-label={group.title}>
            <h3 className="mb-1 text-[13px] font-medium text-ink-2">{group.title}</h3>
            <dl className="divide-y divide-line">
              {group.keys.map(({ keys, does }) => (
                <div key={does} className="flex min-h-10 items-center justify-between gap-4 py-1.5">
                  <dt>{does}</dt>
                  <dd className="shrink-0">
                    <KbdGroup>{keys.map((key) => <Kbd key={key} className="h-6 min-w-6 [font-family:inherit] text-[12px]">{key}</Kbd>)}</KbdGroup>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </ParleyDialog>
  )
}

export { ParleyShortcuts, type ParleyShortcut }
