"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { ParleyWaiting } from "@/components/parley/app/gate"
import { FITS, USES } from "@/components/parley/app/options"
import { nextPath, paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { TEMPLATES } from "@/components/parley/app/templates"
import { ParleyWelcomeScreen } from "@/components/parley/screens/welcome-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyMark } from "@/components/parley/ui/mark"
import { ParleyTwoStepScreen } from "@/components/parley/screens/two-step-screen"
import { PanelAuthScreen, type PanelAuthStep } from "@/components/screens/panel-auth-screen"

/** Sign in, joined to the data. Someone who is in already goes on to the app. The link in an email opens `?step=new-password`. */
function SignInPage() {
  const { ready, failed, data, store } = useParley()
  const router = useRouter()
  const { api } = store
  const said = async (call: Promise<unknown>) => problemIn(await call) || undefined
  const [entering, setEntering] = React.useState(false)
  /* The password was right, and a code is needed: whose, once we know. Null once they went back. */
  const [asking, setAsking] = React.useState<{ email: string } | null>()
  const [note, setNote] = React.useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches && !window.location.search.includes("sign-up"))

  React.useEffect(() => {
    if (data && !entering) router.replace(data.account.welcomed === false ? paths.welcome : nextPath(window.location.search))
  }, [data, entering, router])

  if (!ready || failed || (data && !entering)) return <ParleyWaiting />
  const step = new URLSearchParams(window.location.search).get("step")
  /* The server let them in, so who they are is loaded. The screen says when it is time to open the app. */
  async function enter(call: Promise<unknown>, email = "") {
    const answer = await call
    const problem = problemIn(answer)
    if (problem) return problem
    if (typeof answer === "object" && answer && "secondStep" in answer) return void setAsking({ email })
    setEntering(true)
    await store.load()
  }
  if (asking)
    return (
      <ParleyTwoStepScreen
        email={asking.email}
        onBack={() => setAsking(null)}
        onCode={async (step) => {
          const problem = await enter(api.giveCode(step))
          if (problem) return { error: problem }
          /* The router keeps this page, so after signing out it starts with the login again. */
          setAsking(null)
          setEntering(false)
        }}
      />
    )
  return (
    <>
      <PanelAuthScreen
        logo={<ParleyMark bare className="text-[16px] md:text-[17px]" />}
        /* The logo stands where it does over the menu. */
        className="max-md:has-[>header]:px-4.5 [&>header_a]:gap-2.5 [&>header>div:first-child]:text-[16px] md:[&>header]:h-19 md:[&>header]:ps-2.5 md:[&>header]:pt-5 md:[&>header>div:first-child]:text-[17px]"
        /* The link for a new password works once, so nobody goes back to that. */
        defaultStep={(asking !== null && ["sign-up", "new-password"].includes(step ?? "") ? step : "log-in") as PanelAuthStep}
        onLogIn={({ email, password }) => enter(api.logIn(email, password), email)}
        onSignUp={({ email, password }) => said(api.signUp({ email, password }))}
        onSendLink={(email, reason) => said(api.sendLink(email, reason))}
        onNewPassword={(password) => enter(api.newPassword(password))}
        onProvider={(provider) => enter(api.signInWith(provider))}
        onDone={() => setEntering(false)}
        onStepChange={() => setNote(false)}
        homeHref={paths.home}
      />
      <Sample open={note} onOpenChange={setNote} />
    </>
  )
}

/** Only for the sample: what to type, and the link that an email would bring. Take it out with the sample. */
function Sample({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { store } = useParley()
  const link = "min-h-8 cursor-pointer rounded-md font-medium text-ink underline underline-offset-4 focus-ring"
  /* Small until it is asked for, so it never lies over the button of the form. */
  if (!open)
    return (
      <ParleyButton kind="outline" size="sm" className="fixed end-3 bottom-3 z-40 shadow-(--elev-pop)" onClick={() => onOpenChange(true)}>
        About this sample
      </ParleyButton>
    )
  return (
    <aside aria-label="About this sample" className="fixed inset-x-3 bottom-3 z-40 mx-auto grid max-w-[420px] gap-1.5 rounded-[14px] border border-line bg-surface p-3.5 text-[13px] leading-snug text-ink-2 shadow-(--elev-pop) sm:right-4 sm:bottom-4 sm:left-auto sm:mx-0">
      <p>
        This is a sample, so nothing you type is sent. Use <strong className="font-semibold text-ink">jo@example.com</strong> with any password of 8 characters.
      </p>
      <div className="flex flex-wrap gap-x-4">
        <button
          type="button"
          className={link}
          onClick={async () => {
            await store.api.newPassword("new-account")
            await store.load()
          }}
        >
          Open the link from the email
        </button>
        <button type="button" className={link} onClick={() => onOpenChange(false)}>
          Close
        </button>
      </div>
    </aside>
  )
}

/** The questions after a new account, and the first form. */
function WelcomePage() {
  const { ready, failed, data, store } = useParley()
  const router = useRouter()
  const out = ready && !data && !failed

  React.useEffect(() => {
    if (out) router.replace(paths.signIn)
  }, [out, router])

  if (!data) return <ParleyWaiting />
  return (
    <ParleyWelcomeScreen
      name={data.account.name}
      uses={USES}
      suggest={(uses) => {
        /* One of each use first, then their second choice. */
        const lists = (uses.length ? uses : ["feedback", "signups", "clients"]).map((id) => FITS[id] ?? [])
        const ids = [...new Set([0, 1, 2].flatMap((n) => lists.flatMap((list) => list.slice(n, n + 1))))].slice(0, 3)
        return ids.map((id) => TEMPLATES.find((one) => one.id === id)!).map(({ id, name, about, content }) => ({ id, name, about, theme: content.theme }))
      }}
      onDone={async ({ name, organization, uses, start }) => {
        const template = TEMPLATES.find((one) => one.id === start)
        const problem = problemIn(await store.savePreferences({ uses, organization }))
        if (problem) return { error: problem }
        const made = await store.addForm(template?.name ?? "My first form", template && structuredClone(template.content))
        if ("error" in made) return made
        const saved = problemIn(await store.saveAccount({ name, welcomed: true }))
        if (saved) return { error: saved }
        router.replace(paths.form(made.id))
      }}
    />
  )
}

export { SignInPage, WelcomePage }
