"use client"

import { PromoCode } from "@/components/ui/promo-code"

export default function PromoCodeDemo() {
  return (
    <PromoCode
      item={{ name: "Ash bowl", detail: "Stoneware, 24 cm", picture: "/photos/ash-bowl.webp" }}
      price={6400}
      onApply={async (code) => {
        await new Promise((done) => setTimeout(done, 700))
        return code === "NEWYEAR" ? { off: 1920, says: "30% off" } : { error: "No such code. Try NEWYEAR." }
      }}
    />
  )
}
