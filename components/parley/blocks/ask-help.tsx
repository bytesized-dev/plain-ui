"use client"

import type { SaveAnswer } from "@/lib/block-utils"
import { problemIn } from "@/lib/block-hooks"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { toast } from "@/components/ui/toast"

type ParleyQuestionToUs = { about: string; text: string }

/** Writes to the people behind the app. It stays open, with the text, when it was not sent. */
function ParleyAskHelp({ open, onOpenChange, about = "", replyTo, onSend }: { open: boolean; onOpenChange: (open: boolean) => void; /** What it is about, such as what they searched for. */ about?: string; /** Where the answer goes. */ replyTo: string; onSend: (question: ParleyQuestionToUs) => SaveAnswer }) {
  return (
    <ParleyFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Write to us"
      description={<>We answer by email to <span className="wrap-anywhere">{replyTo}</span>, most often within a day.</>}
      submit="Send"
      onSubmit={async (form) => {
        const text = String(form.get("text")).trim()
        if (!text) return { error: "Write what you want to know." }
        const answer = await onSend({ about: String(form.get("about")).trim(), text })
        if (problemIn(answer)) return answer
        toast.success("Sent. We write back soon.")
      }}
    >
      <ParleyField name="about" label="What is it about?" defaultValue={about} maxLength={120} />
      <ParleyTextArea name="text" label="Your question" rows={5} maxLength={4000} hint="What did you do, and what happened?" />
    </ParleyFormDialog>
  )
}

export { ParleyAskHelp, type ParleyQuestionToUs }
