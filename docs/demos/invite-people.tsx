"use client"

import { InvitePeople } from "@/components/ui/invite-people"

const PHOTOS: Record<string, string> = {
  "ana@norte.example": "/people/ana.webp",
  "femi@norte.example": "/people/femi.webp",
  "priya@norte.example": "/people/priya.webp",
  "lena@norte.example": "/people/lena.webp",
}

export default function InvitePeopleDemo() {
  return (
    <InvitePeople defaultEmails={["ana@norte.example", "femi@norte.example", "priya@norte.example"]} pictureOf={(email) => PHOTOS[email]} onInvite={() => new Promise<void>((done) => setTimeout(done, 900))} />
  )
}
