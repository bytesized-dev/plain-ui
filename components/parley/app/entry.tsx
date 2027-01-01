"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { ParleyWaiting } from "@/components/parley/app/gate"
import { FITS, USES } from "@/components/parley/app/options"
import { nextPath, paths } from "@/components/parley/app/paths"
import { keepNext, takeNext } from "@/components/parley/site/visit"
import { useParley } from "@/components/parley/app/store"
import { TEMPLATES } from "@/components/parley/app/templates"
import { ParleyWelcomeScreen } from "@/components/parley/screens/welcome-screen"
import { ParleyMark } from "@/components/parley/ui/mark"
import { ParleyTwoStepScreen } from "@/components/parley/screens/two-step-screen"
import { PanelAuthScreen, type PanelAuthStep } from "@/components/screens/panel-auth-screen"

/** Sign in, joined to the data. Someone who is in already goes on to the app. The link in an email opens `?step=new-password`. */
function SignInPage() {
  return <React.Suspense fallback={<ParleyWaiting />}><SignIn /></React.Suspense>
}

function SignIn() {
  /* Read from the router: the address of the window is still the old one while a link brings this page. */
  const step = useSearchParams().get("step")
  const { ready, failed, data, store } = useParley()
  const router = useRouter()
  const { api } = store
  const said = async (call: Promise<unknown>) => problemIn(await call) || undefined
  const [entering, setEntering] = React.useState(false)
  /* The password was right, and a code is needed: whose, once we know. Null once they went back. */
  const [asking, setAsking] = React.useState<{ email: string } | null>()
  /* Someone new looks for the link in their email. */
  const [linked, setLinked] = React.useState<"sign-up" | "reset">()
  const [shown, setShown] = React.useState<PanelAuthStep>()
  const looking = shown === "sent" && linked === "sign-up"

  /* They can open the link in another tab, so this page looks now and then if they are in. */
  React.useEffect(() => {
    if (!looking) return
    const timer = window.setInterval(() => void api.load().then((data) => data && store.load(), () => {}), 1500)
    return () => window.clearInterval(timer)
  }, [looking, api, store])

  React.useEffect(() => {
    if (!data || entering) return
    const next = nextPath(window.location.search)
    if (data.account.welcomed === false) {
      /* A new account answers a few questions first, and then goes on to what it came for. */
      keepNext(next === paths.home ? undefined : next)
      return router.replace(paths.welcome)
    }
    /* Someone who pays already changes their plan. They don't buy a second one. */
    const buys = next.startsWith(paths.checkout("", "").split("?")[0]) && data.billing.renewsAt
    const wanted = new URLSearchParams(next.split("?")[1])
    router.replace(buys ? paths.changePlan(wanted.get("plan") ?? "", wanted.get("cycle") ?? "") : next)
  }, [data, entering, router])

  if (!ready || failed || (data && !entering)) return <ParleyWaiting />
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
    <PanelAuthScreen
      key={step}
      logo={<ParleyMark bare className="text-[16px] md:text-[17px]" />}
      /* The logo stands where it does over the menu. */
      className="max-md:has-[>header]:px-4.5 [&>header_a]:gap-2.5 [&>header>div:first-child]:text-[16px] md:[&>header]:h-19 md:[&>header]:ps-2.5 md:[&>header]:pt-5 md:[&>header>div:first-child]:text-[17px]"
      /* The link for a new password works once, so nobody goes back to that. */
      defaultStep={(asking !== null && ["sign-up", "new-password"].includes(step ?? "") ? step : "log-in") as PanelAuthStep}
      onLogIn={({ email, password }) => enter(api.logIn(email, password), email)}
      onSignUp={({ email, password }) => (setLinked("sign-up"), said(api.signUp({ email, password })))}
      onSendLink={(email, reason) => (setLinked(reason), said(api.sendLink(email, reason)))}
      onNewPassword={(password) => enter(api.newPassword(password))}
      onProvider={(provider) => enter(api.signInWith(provider))}
      onDone={() => setEntering(false)}
      onStepChange={setShown}
      homeHref={paths.home}
    />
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
        /* What they came for, such as a plan from the website, comes first. */
        router.replace(takeNext() ?? paths.form(made.id))
      }}
    />
  )
}

export { SignInPage, WelcomePage }
