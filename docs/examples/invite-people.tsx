"use client"

import { InvitePeople } from "@/components/ui/invite-people"

export function Empty() {
  return (
    <InvitePeople onInvite={() => {}} />
  )
}

export function OneBounced() {
  return (
    <InvitePeople defaultEmails={["sam@norte.example", "theo@norte.exmple"]} pictureOf={(email) => `/people/${email.split("@")[0]}.webp`} onInvite={async (emails) => emails.filter((email) => email.endsWith(".exmple"))} />
  )
}
