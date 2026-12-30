"use client"

import { PasswordField } from "@/components/ui/password-field"

export function OwnRules() {
  return (
    <PasswordField
      rules={[
        { id: "long", name: "16 or more", test: (value) => value.length >= 16 },
        { id: "space", name: "A space", test: (value) => value.includes(" ") },
      ]}
    />
  )
}

export function OtherWords() {
  return (
    <PasswordField labels={{ label: "Choose a password", levels: ["Make it long", "Weak", "Better", "Good", "Very strong"] }} />
  )
}
