"use client"

import { ComparePhotos } from "@/components/ui/compare-photos"

export function OtherLabels() {
  return (
    <ComparePhotos before="/photos/harbour-dawn-grey.webp" after="/photos/harbour-dawn.webp" alt="A harbour at dawn" beforeLabel="Original" afterLabel="Edited" />
  )
}

export function StartsLow() {
  return (
    <ComparePhotos before="/photos/harbour-dawn-grey.webp" after="/photos/harbour-dawn.webp" alt="A harbour at dawn" defaultValue={22} />
  )
}
