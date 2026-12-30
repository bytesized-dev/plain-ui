"use client"

import { DownloadButton } from "@/components/ui/download-button"

export default function DownloadButtonDemo() {
  return (
    <DownloadButton
      name="Spring catalogue.pdf"
      size="18.4 MB"
      onDownload={async (report, signal) => {
        for (const part of [0.08, 0.2, 0.27, 0.45, 0.52, 0.74, 0.88, 1]) {
          await new Promise((done) => setTimeout(done, 330))
          if (signal.aborted) return
          report(part)
        }
      }}
    />
  )
}
