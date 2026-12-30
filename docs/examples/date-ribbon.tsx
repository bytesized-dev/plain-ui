"use client"

import { DateRibbon } from "@/components/ui/date-ribbon"

export function NoPrice() {
  return (
    <DateRibbon defaultValue={{ from: "2027-05-07", to: "2027-05-09" }} />
  )
}

export function OtherLanguage() {
  return (
    <DateRibbon locale="fr-FR" labels={{ nights: (n) => (n === 1 ? "nuit" : "nuits") }} defaultValue={{ from: "2027-07-12", to: "2027-07-19" }} />
  )
}
