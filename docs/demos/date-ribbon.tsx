"use client"

import { DateRibbon } from "@/components/ui/date-ribbon"

export default function DateRibbonDemo() {
  return (
    <DateRibbon defaultValue={{ from: "2027-03-11", to: "2027-03-16" }} min="2027-03-03" taken={["2027-03-23", "2027-03-24"]} total={(nights) => `$${(nights * 145).toLocaleString("en-US")}`} />
  )
}
