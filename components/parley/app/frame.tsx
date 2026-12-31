"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { newId } from "@/lib/block-utils"
import { mayOf } from "@/lib/form-team"
import { later } from "@/lib/later"
import { AppWindowIcon } from "@/components/icons/app-window"
import { CircleHelpIcon } from "@/components/icons/circle-help"
import { CommandIcon } from "@/components/icons/command"
import { FileTextIcon } from "@/components/icons/file-text"
import { FolderIcon } from "@/components/icons/folder"
import { HomeIcon } from "@/components/icons/home"
import { InboxIcon } from "@/components/icons/inbox"
import { LayoutIcon } from "@/components/icons/layout"
import { MegaphoneIcon } from "@/components/icons/megaphone"
import { PlugIcon } from "@/components/icons/plug"
import { PlusIcon } from "@/components/icons/plus"
import { SettingsIcon } from "@/components/icons/settings"
import { SparklesIcon } from "@/components/icons/sparkles"
import { SwatchBookIcon } from "@/components/icons/swatch-book"
import { UsersIcon } from "@/components/icons/users"
import { ZapIcon } from "@/components/icons/zap"
import { useDark } from "@/components/parley/app/appearance"
import { ParleyGate } from "@/components/parley/app/gate"
import { NEWS_DAY } from "@/components/parley/app/news-day"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyLimitBar } from "@/components/parley/blocks/limit-bar"
import { ParleyAccountMenu, ParleySidebar } from "@/components/parley/blocks/sidebar"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMeter } from "@/components/parley/ui/meter"

/* Its lists and templates are big, so they come with the first press. */
const ShortcutsWindow = later(() => import("@/components/parley/app/shortcuts-window"))
const SearchWindow = later(() => import("@/components/parley/app/search-window"))

/** The panel around the pages of the workspace. */
function ParleyFrame({ children }: { children: React.ReactNode }) {
  return <ParleyGate around={Frame}>{children}</ParleyGate>
}

function Frame({ children }: { children: React.ReactNode }) {
  const { data, store } = useParley()
  const [dark, setDark] = useDark()
  const [making, setMaking] = React.useState(false)
  const [searching, setSearching] = React.useState<boolean>()
  const [keys, setKeys] = React.useState<boolean>()
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isKeys = event.key === "/" || event.key === "?"
      /* On some keyboards the slash needs Shift. */
      if ((event.key.toLowerCase() !== "k" && !isKeys) || !(event.metaKey || event.ctrlKey) || event.altKey || (event.shiftKey && !isKeys)) return
      /* A dialog that waits for an answer stays where it is. */
      if ([...document.querySelectorAll("[role=dialog], [role=alertdialog]")].some((one) => one.checkVisibility())) return
      event.preventDefault()
      if (isKeys) setKeys(true)
      else setSearching(true)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])
  const router = useRouter()
  const pathname = usePathname()
  const space = useSearchParams().get("space")
  if (!data) return null
  const go = (href: string) => router.push(href)
  const { answers } = data.usage
  const { role } = mayOf(data.members, data.account.id)
  const active = pathname === paths.home ? (space ?? "forms") : pathname.startsWith(paths.settings()) ? "settings" : pathname === paths.templates ? "templates" : pathname === paths.overview ? "overview" : pathname === paths.latest ? "latest" : pathname === paths.bin ? "forms" : pathname.startsWith(paths.spacePeople("")) ? decodeURIComponent(pathname.slice(paths.spacePeople("").length)) : pathname === paths.search() ? "" : pathname === paths.connections ? "connections" : pathname.startsWith(paths.contacts) ? "contacts" : pathname.startsWith(paths.automations) ? "automations" : pathname.startsWith(paths.kits) ? "brand" : pathname.startsWith(paths.landings) ? "pages" : undefined

  return (
    <div className="flex h-dvh flex-col overflow-hidden md:flex-row">
      <a href="#parley-page" className="absolute start-3 top-3 z-50 -translate-y-20 rounded-[10px] bg-ink px-4 py-2 font-medium text-page focus:translate-y-0 focus-ring">Skip to the page</a>
      <ParleySidebar
        homeHref={paths.home}
        active={active}
        onNavigate={go}
        onSearch={() => setSearching(true)}
        items={[
          { id: "overview", label: "Overview", href: paths.overview, icon: <HomeIcon /> },
          { id: "forms", label: "Forms", href: paths.home, icon: <FileTextIcon />, count: data.forms.length },
          { id: "latest", label: "Answers", href: paths.latest, icon: <InboxIcon /> },
          { id: "contacts", label: "Contacts", href: paths.contacts, icon: <UsersIcon /> },
          { id: "automations", label: "Automations", href: paths.automations, icon: <ZapIcon /> },
          { id: "pages", label: "Pages", href: paths.landings, icon: <AppWindowIcon /> },
          { id: "templates", label: "Templates", href: paths.templates, icon: <LayoutIcon /> },
          { id: "brand", label: "Brand kits", href: paths.kits, icon: <SwatchBookIcon /> },
          { id: "connections", label: "Connections", href: paths.connections, icon: <PlugIcon /> },
          { id: "settings", label: "Settings", href: paths.settings(), icon: <SettingsIcon /> },
        ]}
        spaces={data.spaces.map((one) => ({ id: one.id, label: one.name, href: paths.space(one.id), icon: <FolderIcon />, count: data.forms.filter((form) => form.spaceId === one.id).length }))}
        spacesAction={
          role !== "viewer" && <ParleyIconButton label="New space" size="sm" onClick={() => setMaking(true)}>
            <PlusIcon />
          </ParleyIconButton>
        }
        note={
          <div className="grid gap-3">
            <ParleyMeter label="Answers this month" className="grid-cols-1 *:col-span-1 [&>span]:text-start" used={answers.used} limit={answers.limit} />
            {data.billing.plan === "free" && (
              <ParleyButton asChild kind="tint" size="sm">
                <a href={paths.plans} onClick={(event) => (event.preventDefault(), go(paths.plans))}>See the plans</a>
              </ParleyButton>
            )}
          </div>
        }
        account={
          <ParleyAccountMenu
            name={data.account.name}
            detail={data.preferences.organization || data.account.email}
            dark={dark}
            onDarkChange={setDark}
            onNavigate={go}
            links={[
              { label: "Settings", href: paths.settings(), icon: <SettingsIcon /> },
              { label: "People", href: paths.settings("people"), icon: <UsersIcon /> },
              { label: "Plans", href: paths.plans, icon: <SparklesIcon /> },
              { label: "Help", href: paths.help(), icon: <CircleHelpIcon /> },
              { label: "What is new", href: paths.news, icon: <MegaphoneIcon />, fresh: !!data.account.seenNews && data.account.seenNews < NEWS_DAY },
              { label: "Shortcuts", onSelect: () => setKeys(true), icon: <CommandIcon /> },
            ]}
            onSignOut={() => void store.signOut()}
          />
        }
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ParleyLimitBar {...answers} usageHref={paths.settings("usage")} plansHref={paths.plans} onNavigate={go} />
        <div id="parley-page" tabIndex={-1} className="flex min-h-0 min-w-0 flex-1 outline-none">
          {children}
        </div>
      </div>
      {keys !== undefined && <ShortcutsWindow open={keys} onOpenChange={setKeys} />}
      {searching !== undefined && <SearchWindow open={searching} onOpenChange={setSearching} />}
      <ParleyFormDialog
        open={making}
        onOpenChange={setMaking}
        title="New space"
        description="Forms that belong together, such as for one client."
        submit="Make it"
        onSubmit={async (form) => {
          const name = String(form.get("name")).trim()
          if (!name) return { error: "Give it a name." }
          const id = newId("space")
          const answer = await store.saveSpace({ id, name })
          if (problemIn(answer)) return answer
          go(paths.space(id))
        }}
      >
        <ParleyField name="name" label="Name" maxLength={40} />
      </ParleyFormDialog>
    </div>
  )
}

export { ParleyFrame }
