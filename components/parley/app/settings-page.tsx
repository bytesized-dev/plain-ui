"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"

import { mayOf } from "@/lib/form-team"
import { later } from "@/lib/later"
import { saveFile } from "@/lib/product-tools"
import { useDark } from "@/components/parley/app/appearance"
import { PLANS } from "@/components/parley/app/options"
import { paths, siteOf } from "@/components/parley/app/paths"
import { SECTIONS } from "@/components/parley/app/sections"
import { useParley } from "@/components/parley/app/store"
import type { ParleyCard } from "@/components/parley/blocks/card"
import { ParleySettingGroup, ParleySettingRow, ParleySettingSelect, ParleySettingSwitch, ParleySettingText } from "@/components/parley/blocks/settings"
import { ParleySettingsScreen } from "@/components/parley/screens/settings-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { Spinner } from "@/components/ui/spinner"

/* Each of these is on one page of the settings, so the others don't load it. */
const Loading = () => <Spinner className="mx-auto my-10 size-5" label="Loading" />
const ParleyAddresses = later(() => import("@/components/parley/blocks/addresses").then((loaded) => loaded.ParleyAddresses), Loading)
const ParleyBilling = later(() => import("@/components/parley/blocks/billing").then((loaded) => loaded.ParleyBilling), Loading)
const ParleyKeys = later(() => import("@/components/parley/blocks/keys").then((loaded) => loaded.ParleyKeys), Loading)
const ParleyMembers = later(() => import("@/components/parley/blocks/members").then((loaded) => loaded.ParleyMembers), Loading)
const ParleySecurity = later(() => import("@/components/parley/blocks/security").then((loaded) => loaded.ParleySecurity), Loading)

const ParleyBillToForm = later(() => import("@/components/parley/blocks/bill-to").then((loaded) => loaded.ParleyBillToForm), Loading)
const Activity = later(() => import("@/components/parley/app/settings-activity"), Loading)
const Usage = later(() => import("@/components/parley/app/settings-usage"), Loading)
const Workspace = later(() => import("@/components/parley/app/settings-workspace"), Loading)

/** The settings, joined to the data. The address says which page is open. */
function SettingsPage() {
  const router = useRouter()
  const { data } = useParley()
  const section = useParams().section
  const active = SECTIONS.find((one) => one.id === section)?.id
  const Page = PAGES[active ?? SECTIONS[0].id]
  if (!data) return null
  return (
    <ParleySettingsScreen sections={SECTIONS} active={active} indexHref={paths.settings()} onNavigate={(href) => router.push(href)}>
      <Page />
    </ParleySettingsScreen>
  )
}

/* Every page below shows only when there is data. */
function useData() {
  const { data, store } = useParley()
  return { data: data!, store }
}

function You() {
  const { data, store } = useData()
  const [dark, setDark] = useDark()
  return (
    <>
      <ParleySettingGroup title="About you">
        <ParleySettingText title="Name" value={data.account.name} required maxLength={80} autoComplete="name" onSave={(name) => store.saveAccount({ name })} />
        <ParleySettingRow title="Email" hint="Write to us to change it.">
          <span className="min-w-0 truncate text-ink-2">{data.account.email}</span>
        </ParleySettingRow>
      </ParleySettingGroup>
      <ParleySettingGroup title="On this device">
        <ParleySettingSelect title="Appearance" hint="Your forms keep the colours you give them." value={dark ? "dark" : "light"} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} onSave={(mode) => setDark(mode === "dark")} />
        <ParleySettingRow title="Sign out">
          <ParleyButton kind="outline" onClick={() => void store.signOut()}>Sign out</ParleyButton>
        </ParleySettingRow>
      </ParleySettingGroup>
    </>
  )
}

function People() {
  const { data, store } = useData()
  const { manages } = mayOf(data.members, data.account.id)
  return (
    <ParleyMembers
      members={data.members}
      you={data.account.id}
      seats={data.usage.seats}
      onInvite={manages ? (emails, role) => store.invite(emails, role) : undefined}
      onRole={manages ? (id, role) => store.changeMember(id, store.api.setRole(id, role), (member) => ({ ...member, role })) : undefined}
      onRemove={manages ? (id) => store.changeMember(id, store.api.removeMember(id), () => null) : undefined}
      onCopyLink={
        manages
          ? async (id) => {
              const answer = await store.api.inviteCode(id)
              return "error" in answer ? answer : { href: siteOf(window.location) + paths.join(answer.code) }
            }
          : undefined
      }
    />
  )
}

function Notifications() {
  const { data, store } = useData()
  const { preferences } = data
  return (
    <ParleySettingGroup title="By email">
      <ParleySettingSwitch title="A new answer" hint="For every form you make from now on. Each form can change it under Share." value={preferences.notifyAnswers} onSave={(notifyAnswers) => store.savePreferences({ notifyAnswers })} />
      <ParleySettingSwitch title="The week in short" hint="How your forms did, every Monday." value={preferences.weeklyMail} onSave={(weeklyMail) => store.savePreferences({ weeklyMail })} />
      <ParleySettingSwitch title="News about the product" hint="At most once a month." value={preferences.newsMail} onSave={(newsMail) => store.savePreferences({ newsMail })} />
    </ParleySettingGroup>
  )
}

function Billing() {
  const { data, store } = useData()
  const router = useRouter()
  const { billing, account } = data
  const { manages } = mayOf(data.members, data.account.id)
  const plan = PLANS.find((one) => one.id === billing.plan)
  return (
    <>
      <ParleyBilling
        billing={billing}
        planName={plan?.name ?? "Free"}
        nextName={PLANS.find((one) => one.id === billing.next?.plan)?.name}
        {...(manages && {
          onChangePlan: () => router.push(paths.plans),
          onCard: (card: ParleyCard) => store.saveCard(card),
          onSeats: () => router.push(paths.changePlan(billing.plan, billing.cycle)),
          onCancel: () => router.push(paths.cancelPlan),
          onResume: () => store.cancelPlan(false),
        })}
        seats={plan?.perSeat ? data.usage.seats : undefined}
        onInvoice={(invoice) => router.push(paths.invoice(invoice.id))}
      />
      {manages && billing.plan !== "free" && <ParleyBillToForm to={billing.to ?? { name: "", address: "", taxId: "", email: account.email }} onSave={(to) => store.saveBillTo(to)} />}
    </>
  )
}

function Keys() {
  const { data, store } = useData()
  return <ParleyKeys keys={data.keys} onMake={(name) => store.makeKey(name)} onDelete={(id) => store.deleteKey(id)} />
}

function Addresses() {
  const { data, store } = useData()
  const used = Object.fromEntries((data.addresses ?? []).map(({ id }) => [id, data.forms.filter((form) => form.settings.address === id).length]))
  return <ParleyAddresses addresses={data.addresses} used={used} onAdd={(host) => store.addAddress(host)} onCheck={(id) => store.checkAddress(id)} onDelete={(id) => store.deleteAddress(id)} />
}

function Security() {
  const { data, store } = useData()
  return (
    <ParleySecurity
      twoStep={data.security.twoStep}
      onStartTwoStep={store.startTwoStep}
      onTwoStep={(on, code) => store.setTwoStep(on, code)}
      onPassword={store.changePassword}
      sessions={data.security.sessions}
      onEndSession={(id) => store.endSession(id)}
    />
  )
}

function YourData() {
  const { data, store } = useData()
  const [asking, setAsking] = React.useState(false)
  const owns = mayOf(data.members, data.account.id).role === "owner"
  return (
    <>
      <ParleySettingGroup title="Take it with you">
        <ParleySettingRow title="Forms and settings" hint="One file. The answers of a form are on its Answers page.">
          <ParleyButton
            kind="outline"
            onClick={() => {
              const { account, preferences, spaces, forms, members } = data
              saveFile("my-forms.json", JSON.stringify({ account, preferences, spaces, forms, members }, null, 2), "application/json")
            }}
          >
            Download
          </ParleyButton>
        </ParleySettingRow>
      </ParleySettingGroup>
      <ParleySettingGroup title="The way out">
        <ParleySettingRow title={owns ? "Delete the account" : "Leave the workspace"} hint={owns ? "Your forms close, and every answer goes away." : "The forms you made stay with the others."}>
          <ParleyButton kind="outline" className="text-danger-ink" onClick={() => setAsking(true)}>{owns ? "Delete" : "Leave"}</ParleyButton>
        </ParleySettingRow>
      </ParleySettingGroup>
      <ParleyConfirm open={asking} onOpenChange={setAsking} title={owns ? "Delete your account?" : "Leave this workspace?"} description={owns ? "Your forms and all their answers go away for good, and nobody can bring them back." : "You lose access at once, and need a new invite to come back. Your forms stay here."} action={owns ? "Delete my account" : "Leave"} onConfirm={() => store.leave(store.api.deleteAccount())} />
    </>
  )
}

const PAGES: Record<string, React.ComponentType> = { you: You, workspace: Workspace, people: People, notifications: Notifications, billing: Billing, usage: Usage, addresses: Addresses, keys: Keys, security: Security, activity: Activity, data: YourData }

export { SettingsPage }
