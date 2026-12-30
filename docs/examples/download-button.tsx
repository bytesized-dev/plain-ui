"use client"

import { DownloadButton } from "@/components/ui/download-button"

export function DownloadFails() {
  return (
    <DownloadButton
      name="Backup.zip"
      size="240 MB"
      onDownload={async (report) => {
        for (const part of [0.2, 0.4]) {
          await new Promise((done) => setTimeout(done, 400))
          report(part)
        }
        return { error: "The connection dropped. Try again." }
      }}
    />
  )
}

export function OtherWords() {
  return (
    <DownloadButton name="Invoice 2041.pdf" size="84 KB" labels={{ get: "Get invoice" }} onDownload={async (report) => report(1)} />
  )
}
