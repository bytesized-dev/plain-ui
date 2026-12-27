"use client"

import { useRef } from "react"

import { UploadTray } from "@/components/ui/upload-tray"

export function PicturesOnly() {
  return (
    <UploadTray
      title="Photos of the flat"
      accept="image/*"
      maxSize={5 * 1024 * 1024}
      onUpload={async (_file, { signal, onProgress }) => {
        for (let part = 0.1; part < 1 && !signal.aborted; part += 0.1) {
          await new Promise((next) => setTimeout(next, 120))
          onProgress(part)
        }
      }}
      onRemove={() => {}}
    />
  )
}

export function FirstTryFails() {
  const tried = useRef(new Set<string>())
  return (
    <UploadTray
      title="Contracts"
      onUpload={async (file, { onProgress }) => {
        onProgress(0.4)
        await new Promise((next) => setTimeout(next, 900))
        if (tried.current.has(file.name)) return
        tried.current.add(file.name)
        return { error: "The connection was lost." }
      }}
    />
  )
}
