import { paths } from "@/components/parley/app/paths"
import type { ParleySection } from "@/components/parley/blocks/settings"
import { ActivityIcon } from "@/components/icons/activity"
import { BellIcon } from "@/components/icons/bell"
import { BuildingIcon } from "@/components/icons/building"
import { CreditCardIcon } from "@/components/icons/credit-card"
import { DatabaseIcon } from "@/components/icons/database"
import { GaugeIcon } from "@/components/icons/gauge"
import { GlobeIcon } from "@/components/icons/globe"
import { KeyIcon } from "@/components/icons/key"
import { ShieldIcon } from "@/components/icons/shield"
import { UserIcon } from "@/components/icons/user"
import { UsersIcon } from "@/components/icons/users"

/** The pages of the settings, in the order the list shows them. */
export const SECTIONS: ParleySection[] = [
  { id: "you", label: "You", hint: "Your name, your email and how it looks", icon: <UserIcon /> },
  { id: "workspace", label: "Workspace", hint: "Its name, its spaces and how a new form starts", icon: <BuildingIcon /> },
  { id: "people", label: "People", hint: "Who works on the forms with you", icon: <UsersIcon /> },
  { id: "notifications", label: "Notifications", hint: "What you get by email", icon: <BellIcon /> },
  { id: "billing", label: "Plan and billing", hint: "Your plan, your card and your invoices", icon: <CreditCardIcon /> },
  { id: "usage", label: "Usage", hint: "The answers of this month, and where they go", icon: <GaugeIcon /> },
  { id: "addresses", label: "Web addresses", hint: "Your own name in the links", icon: <GlobeIcon /> },
  { id: "keys", label: "Access keys", hint: "For programs that read your answers", icon: <KeyIcon /> },
  { id: "security", label: "Security", hint: "Your password and your devices", icon: <ShieldIcon /> },
  { id: "activity", label: "Activity", hint: "Who did what, and when", icon: <ActivityIcon /> },
  { id: "data", label: "Your data", hint: "Take it with you, or delete it", icon: <DatabaseIcon /> },
].map((section) => ({ ...section, href: paths.settings(section.id) }))
