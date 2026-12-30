"use client"

import { PromoCode } from "@/components/ui/promo-code"

export function NoPicture() {
  return (
    <PromoCode item={{ name: "Pottery class", detail: "Saturday, two hours" }} price={4500} currency="EUR" locale="de-DE" onApply={() => ({ off: 1000, says: "10 off" })} />
  )
}

export function CodeEnded() {
  return (
    <PromoCode item={{ name: "Tea set", detail: "Six pieces", picture: "/photos/tea-set.webp" }} price={14000} onApply={async () => ({ error: "This code ended on Friday." })} />
  )
}
