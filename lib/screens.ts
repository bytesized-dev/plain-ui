/*
 * Every screen, in one place, the way lib/catalog.ts holds the components. The website and the
 * MCP server read it from here, in this order.
 *
 * The file that ships is components/screens/<name>.tsx. Its live demo is in docs/screen-demos/,
 * and /view/<name> shows it on its own.
 */
import type { Prop } from "@/lib/catalog";
import type { Mode } from "@/lib/look";

export type ScreenCategory = "auth" | "onboarding" | "workspace" | "billing" | "money";

/* In the order someone meets them in an app. */
export const SCREEN_CATEGORIES: { id: ScreenCategory; label: string; text: string }[] = [
  { id: "auth", label: "Auth", text: "Signing in, signing up and getting back in." },
  { id: "onboarding", label: "Onboarding", text: "From a new account to a workspace that is ready." },
  { id: "workspace", label: "Workspace", text: "Where the work happens every day." },
  { id: "billing", label: "Billing and upgrades", text: "Paying, changing the plan and leaving." },
  { id: "money", label: "Money", text: "Banking, transfers, investing and the books." },
];

export type Screen = {
  /** Registry name, file name and URL slug. It ends in -screen, so it never clashes with a component. */
  name: string;
  title: string;
  category: ScreenCategory;
  /** All of it, for agents and search engines. */
  description: string;
  /** The one line on its page, at most twelve words. Left out when the description is that short. */
  summary?: string;
  usage: string;
  /** What it does and what is left to you. */
  notes: string[];
  props: Prop[];
  /** Height of the preview, in pixels. */
  height: number;
  /** For a screen with a look of its own: the mode its preview starts in. */
  mode?: Mode;
};

const HISTORY: Prop = ["history", "boolean", "true", "Lets the browser's Back and Forward go through the steps, on the same address. To put the step in the address, replace it in onStepChange and don't push. Turn this off for a flow in a dialog."];

export const SCREENS: Screen[] = [
  {
    name: "pill-auth-screen",
    title: "Pill auth",
    category: "auth",
    description: "The whole way in, one question at a time: log in, sign up, a code by email, the profile and a new password.",
    summary: "Log in and sign up, one question at a time.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PillAuthScreen } from "@/components/screens/pill-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <PillAuthScreen
      appName="Acme"
      onLogIn={(details) => post("/api/log-in", details, "Incorrect email address or password")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onSendCode={(email, reason) => post("/api/send-code", { email, reason }, "The code could not be sent. Try again.")}
      onCheckCode={(code, email, reason) => post("/api/check-code", { code, email, reason }, "That code is wrong or too old.")}
      onNewPassword={(password, email) => post("/api/new-password", { password, email }, "The password was not changed. Try again.")}
      onProfile={(profile) => post("/api/profile", profile, "That was not saved. Try again.")}
      onProvider={(provider) => post("/api/log-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all nine steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "It has a look of its own, set at the top of the file: colours for light and dark, and the font. It changes nothing outside this screen.",
      "The font is Figtree, from a package that comes with the install.",
      "Your server does the checking. Before it saves a new password, it has to know that the code for that email was right, so keep that in a session and never trust the email alone.",
      "Answer the same way for an email with no account, on a login and on a reset.",
      "Leave onProfile out and a sign up ends after the code. Leave onProvider out to hide the provider buttons.",
      "A password needs 12 characters. Change that, the length of the code and the wait before another email at the top of the file.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Return nothing when it worked, or the message to show. Required."],
      ["onSignUp", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Make the account and email the code. Required."],
      ["onSendCode", "(email: string, reason: CodeReason) => Promise<string | { error: string } | void>", "", "Email a code. The reason is log-in, sign-up or reset. Required."],
      ["onCheckCode", "(code: string, email: string, reason: CodeReason) => Promise<string | { error: string } | void>", "", "Check the code. Required."],
      ["onNewPassword", "(password: string, email: string) => Promise<string | { error: string } | void>", "", "Save the new password, after the code for a reset. Required."],
      ["onProfile", "(profile: { name: string; birthday: string }) => Promise<string | { error: string } | void>", "", "Save the name and the birthday. Without it there is no profile step."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Called with the one that was pressed. Without it the buttons are hidden. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["providers", "Provider[]", "[\"google\", \"apple\", \"microsoft\"]", "Which buttons, in order: google, apple, microsoft, github, gitlab, bitbucket, chatgpt, passkey, sso and email."],
      ["onDone", "() => void", "", "Signed in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["defaultStep", "PillAuthStep", "\"log-in\"", "Where it starts: log-in, password, sign-up, create-password, code, profile, reset, new-password or changed."],
      ["defaultEmail", "string", "", "Fills in the email. Pass it when it starts after the first step."],
      ["defaultReason", "CodeReason", "", "What the code is for, when it starts on the code."],
      ["onStepChange", "(step: PillAuthStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name in the bar and in the text."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["homeHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 880,
    mode: "light",
  },
  {
    name: "grid-auth-screen",
    title: "Grid auth",
    category: "auth",
    description: "Sign in for a developer tool: password, SSO and code hosts on one page, sign up, and a new password by link.",
    summary: "Sign in for a developer tool, all on one page.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { GridAuthScreen } from "@/components/screens/grid-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function SignInPage() {
  const router = useRouter()

  return (
    <GridAuthScreen
      appName="Acme"
      onSignIn={(details) => post("/api/sign-in", details, "That email and password don't match")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onSendLink={(email, reason) => post("/api/send-link", { email, reason }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onSso={(email) => post("/api/sso", { email }, "No company sign in is set up for that email")}
      onProvider={(provider) => post("/api/sign-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all seven steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "The link for a new password opens a page of yours. Render the same screen there with defaultStep set to new-password, and check the token from the link on your server before you save anything.",
      "It has a look of its own, set at the top of the file: colours for light and dark, square corners, and the font. It changes nothing outside this screen.",
      "The font is Inter Tight, from a package that comes with the install.",
      "SSO asks for a work email and then leaves for the company's own page. Leave onSso out to hide it, and onProvider out to hide every button.",
      "The grid is drawn by the code, with no image. It shows from 1024px, so it never sits behind the form.",
      "Answer the same way for a wrong email and a wrong password, and for a reset for an email with no account.",
    ],
    props: [
      ["onSignIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Return nothing when it worked, or the message to show. Required."],
      ["onSignUp", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Make the account and email a link that confirms the address. Required."],
      ["onSendLink", "(email: string, reason: LinkReason) => Promise<string | { error: string } | void>", "", "Email a link. The reason is sign-up or reset. It also runs when they ask for it again. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onSso", "(email: string) => Promise<string | { error: string } | void>", "", "Send them to their company's own sign in page. Without it there is no SSO."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Called with the one that was pressed. Without it the buttons are hidden. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["providers", "Provider[]", "[\"github\", \"google\", \"sso\"]", "Which buttons, in order. With three or more they sit three in a row, and two in a row on sign up when only two are left."],
      ["moreProviders", "Provider[]", "[\"gitlab\", \"bitbucket\"]", "The ones behind More options. Pass an empty list to leave that out."],
      ["onDone", "() => void", "", "Signed in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["defaultStep", "GridAuthStep", "\"sign-in\"", "Where it starts: sign-in, sso, sign-up, reset, sent, new-password or changed."],
      ["defaultEmail", "string", "", "Fills in the email."],
      ["defaultReason", "LinkReason", "\"reset\"", "What the link is for, when it starts on sent."],
      ["onStepChange", "(step: GridAuthStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name in the titles, and above them when there is no logo."],
      ["logo", "ReactNode", "", "Your mark, 32px, above the title."],
      ["supportEmail", "string", "", "Shown on the reset step, for someone who has lost their email too."],
      ["homeHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "dark",
  },
  {
    name: "panel-auth-screen",
    title: "Panel auth",
    category: "auth",
    description: "Sign up and log in beside a dark panel with moving slides: email first, SSO, a password with rules, and a new password by link.",
    summary: "Sign up beside a dark panel with moving slides.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PanelAuthScreen } from "@/components/screens/panel-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <PanelAuthScreen
      appName="Acme"
      contactHref="/contact"
      onLogIn={(details) => post("/api/log-in", details, "That email and password don't match")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onSendLink={(email, reason) => post("/api/send-link", { email, reason }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onSso={(email) => post("/api/sso", { email }, "No company login is set up for that email")}
      onProvider={(provider) => post("/api/log-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all nine steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "Pass slides to show your own product. art is any element, and it fills a box of 492 by 230. The three drawings that come with it are code, with no images.",
      "The slides move every five seconds. They wait under the pointer, stop with the button, and never start for someone who asked for less motion. Below 1024px the panel is gone.",
      "It has a look of its own, set at the top of the file: colours for light and dark, and round corners. It changes nothing outside this screen. The font is the one of the device, so there is nothing to load.",
      "The link for a new password opens a page of yours. Render the same screen there with defaultStep set to new-password, and check the token from the link on your server before you save anything.",
      "The rules for a password are a list at the top of the file. Your server has to check them too.",
      "The switches on the sign up start off. onSignUp gets the ids of the ones that were turned on. Write your own in choices.",
      "Going on from the email checks nothing, so nobody can use it to find out who has an account. Answer the same way for a wrong email and a wrong password.",
      "panelFooter is for the logos of real customers. Leave it out until you have them.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Return nothing when it worked, or the message to show. Required."],
      ["onSignUp", "(details: { email: string; password: string; choices: string[] }) => Promise<string | { error: string } | void>", "", "Make the account and email a link that confirms the address. Required."],
      ["onSendLink", "(email: string, reason: LinkReason) => Promise<string | { error: string } | void>", "", "Email a link. The reason is sign-up or reset. It also runs when they ask for it again. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onSso", "(email: string) => Promise<string | { error: string } | void>", "", "Send them to their company's own login page. Without it there is no SSO."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Called with the one that was pressed. Without it the buttons are hidden, and a sign up starts on the form. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["providers", "Provider[]", "[\"google\", \"microsoft\"]", "Which buttons, in order."],
      ["onDone", "() => void", "", "Logged in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["slides", "Slide[]", "three drawings", "label, title and art for each slide in the panel."],
      ["panelTitle", "string", "a sample line", "Over the slides, on the login."],
      ["panelFooter", "ReactNode", "", "Under the slides, on the sign up."],
      ["tagline, signUpTitle", "string", "a sample line", "Under the title of the login, and the title of the sign up."],
      ["choices", "Choice[]", "two samples", "id and label for each switch behind See options. Pass an empty list to leave them out."],
      ["languages", "{ value: string; label: string }[]", "", "Shows the language menu."],
      ["language, onLanguageChange", "string, (language: string) => void", "", "The language that is picked, and what to do with a new one."],
      ["defaultStep", "PanelAuthStep", "\"log-in\"", "Where it starts: log-in, password, sso, sign-up, sign-up-email, sent, reset, new-password or changed."],
      ["defaultEmail", "string", "", "Fills in the email. Pass it when it starts on password, sent or new-password."],
      ["defaultReason", "LinkReason", "\"reset\"", "What the link is for, when it starts on sent."],
      ["onStepChange", "(step: PanelAuthStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["contactHref", "string", "", "Shows Have a question? at the top, with a link."],
      ["homeHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "wave-auth-screen",
    title: "Wave auth",
    category: "auth",
    description: "Sign in over a slow ribbon of colour: password, a code from an app or a text, SSO, a passkey, sign up and a password reset.",
    summary: "Sign in over a slow ribbon of colour.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { WaveAuthScreen } from "@/components/screens/wave-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <WaveAuthScreen
      appName="Acme"
      onLogIn={async (details) => {
        const response = await fetch("/api/log-in", { method: "POST", body: JSON.stringify(details) })
        if (!response.ok) return "Incorrect email or password."
        if ((await response.json()).twoStep) return { twoStep: true }
      }}
      onCode={(details) => post("/api/log-in/code", details, "That code is wrong.")}
      onSendCode={() => post("/api/log-in/text", {}, "The text could not be sent. Try again.")}
      onSignUp={(account) => post("/api/sign-up", account, "The account was not made. Try again.")}
      onSendLink={(email, reason, backupEmail) => post("/api/send-link", { email, reason, backupEmail }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onSso={(email) => post("/api/sso", { email }, "No company login is set up for that email.")}
      onProvider={(provider) => post("/api/log-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all thirteen steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "onLogIn answers { twoStep: true } to ask for a code. The code goes off by itself on the sixth digit.",
      "The ribbon is drawn with WebGL by code in the file, with no library and no image. A still drawing of the same shape shows until it has drawn and where there is no WebGL. It stops when the tab is hidden, holds one frame for less motion, and is left out below 500px.",
      "Change the ribbon's shape in CURVES and its colours in SHEETS, at the lower half of the file. The rest of the look is at the top, for light and dark. It changes nothing outside this screen.",
      "It uses Hanken Grotesk, which installs with the screen.",
      "The link for a new password opens a page of yours. Render the same screen there with defaultStep set to new-password, and check the token from the link on your server before you save anything.",
      "Answer the same way for a wrong email and a wrong password. The screen after a reset never says whether there is an account.",
      "Check the length of a password on your server too.",
      "The lines beside the sign up form are samples. Write what is true of your product.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string; remember: boolean }) => Promise<string | { error: string } | { twoStep: true } | void>", "", "Return nothing when it worked, the message to show, or { twoStep: true } to ask for a code. Required."],
      ["onCode", "(details: { code: string; method: CodeMethod }) => Promise<string | { error: string } | void>", "", "Check the second step. The method is app, text or backup. Required."],
      ["onSendCode", "() => Promise<string | { error: string } | void>", "", "Text a code. Without it there is no text message way."],
      ["onSignUp", "(account: NewAccount) => Promise<string | { error: string } | void>", "", "email, name, password, country and updates. Make the account and email a link that confirms the address. Required."],
      ["onSendLink", "(email: string, reason: LinkReason, backupEmail?: string) => Promise<string | { error: string } | void>", "", "Email a link. The reason is verify or reset. It also runs when they ask for it again. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onSso", "(email: string) => Promise<string | { error: string } | void>", "", "Send them to their company's own login page. Without it there is no SSO."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Google or the passkey. Without it they are hidden. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["onDone", "() => void", "", "Signed in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["providers", "Provider[]", "[\"google\", \"passkey\", \"sso\"]", "Which buttons, in order."],
      ["countries", "string[]", "eight samples", "The country menu on the sign up."],
      ["benefits", "Benefit[]", "three samples", "title and text beside the sign up form on a wide window."],
      ["mailHref", "string", "", "Shows Open your mail after a sign up."],
      ["defaultStep", "WaveAuthStep", "\"log-in\"", "Where it starts: log-in, sso, code, another-way, text-code, backup-code, sign-up, verify, verified, reset, sent, new-password or changed."],
      ["defaultEmail", "string", "", "Fills in the email. Pass it when it starts on verify, verified, sent or new-password."],
      ["onStepChange", "(step: WaveAuthStep) => void", "", "Called with each new step."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["homeHref, termsHref, privacyHref", "string", "\"/\", \"/terms\", \"/privacy\"", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "sky-auth-screen",
    title: "Sky auth",
    category: "auth",
    description: "Log in and sign up on a sky blue page with a cream card, buttons that sink when pressed and code comments that type in the corner.",
    summary: "A cream card on a sky blue page.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { SkyAuthScreen } from "@/components/screens/sky-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <SkyAuthScreen
      appName="Acme"
      supportHref="/contact"
      onLogIn={async (details) => {
        const response = await fetch("/api/log-in", { method: "POST", body: JSON.stringify(details) })
        if (!response.ok) return "That email and password don't match"
        if ((await response.json()).twoStep) return { twoStep: true }
      }}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onSendLink={(email, reason) => post("/api/send-link", { email, reason }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onCode={(code) => post("/api/two-step", { code }, "That code is not right")}
      onSso={(email) => post("/api/sso", { email }, "No company login is set up for that email")}
      onProvider={(provider) => post("/api/log-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all twelve steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "On the login and the sign up, Continue opens the password field in the same card. It opens for every email, so nobody can use it to find out who has an account. Answer the same way for a wrong email and a wrong password.",
      "onLogIn can answer { twoStep: true } to ask for a code from an authenticator app. Pass onCode with it.",
      "The comments in the corner are yours to write: two short lines for any step, in comments. They type once when the step changes, are hidden below 576px, and show at once for someone who asked for less motion.",
      "The data region menu starts with the United States and the European Union, each with two lines behind \"which one is for me?\". Pass your own regions, or an empty list to leave it out.",
      "It has a look of its own, set at the top of the file: a blue sky, a cream card and an orange button, in light and dark. It changes nothing outside this screen. The type is Inter, and the comments use the mono font of the device.",
      "The link for a new password opens a page of yours. Render the same screen there with defaultStep set to new-password, and check the token from the link on your server before you save anything.",
      "A password needs 8 characters. Your server has to check that too.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string; region?: string }) => Promise<string | { error: string } | { twoStep: true } | void>", "", "Return nothing when it worked, the message to show, or { twoStep: true } to ask for a code. Required."],
      ["onSignUp", "(details: { email: string; password: string; region?: string }) => Promise<string | { error: string } | void>", "", "Make the account and email a link that confirms the address. Required."],
      ["onSendLink", "(email: string, reason: LinkReason) => Promise<string | { error: string } | void>", "", "Email a link. The reason is verify or reset. It also runs when they ask for it again. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onCode", "(code: string) => Promise<string | { error: string } | void>", "", "Check the six digits from their authenticator app."],
      ["onSso", "(email: string) => Promise<string | { error: string } | void>", "", "Send them to their company's own login page. Without it there is no SSO."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Called with the logo that was pressed, or passkey. Without it the logos and the passkey are hidden. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["onDone", "() => void", "", "Logged in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["providers", "Provider[]", "[\"google\", \"github\", \"gitlab\", \"sso\", \"passkey\"]", "Which buttons, in order. The passkey is left off the sign up."],
      ["regions", "Region[]", "US and EU", "value, label, flag and points for each place data is kept. Pass an empty list to leave the menu out."],
      ["region, onRegionChange", "string, (region: string) => void", "", "The region that is picked, and what to do with a new one."],
      ["comments", "Partial<Record<SkyAuthStep, [string, string]>>", "our own", "Your two lines for any step."],
      ["defaultStep", "SkyAuthStep", "\"log-in\"", "Where it starts: log-in, password, two-step, sso, sign-up, sign-up-password, verify, reset, reset-sent, new-password, changed or done."],
      ["defaultEmail", "string", "", "Fills in the email. Pass it when it starts on a step after the email."],
      ["onStepChange", "(step: SkyAuthStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name over the card and in the title."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["supportHref", "string", "", "Shows Can't log in? under the login, with a link."],
      ["homeHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "gallery-auth-screen",
    title: "Gallery auth",
    category: "auth",
    description: "Log in and sign up beside a wall of pictures that folds and opens again at each step: one question at a time, interests, and a new password by link.",
    summary: "Log in beside a wall of pictures that moves.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { GalleryAuthScreen } from "@/components/screens/gallery-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <GalleryAuthScreen
      appName="Acme"
      onLogIn={(details) => post("/api/log-in", details, "That email and password don't match")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onProfile={(profile) => post("/api/profile", profile, "That was not saved. Try again.")}
      onSendLink={(email) => post("/api/send-link", { email }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all eleven steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "Pass images to show your own pictures. Each one is a src or any element as art, with alt, width and height. Pass captions for a line under each set. The eight that come with it are drawn in code.",
      "The pictures stay still until the sign up moves a step. Then they fold into a pile and open as the next set. With less motion asked for, they change at once. Below 1024px they are gone.",
      "It has a look of its own, set at the top of the file: colours for light and dark, round corners and Geist. It changes nothing outside this screen.",
      "The link for a new password opens a page of yours. Render the same screen there with defaultStep set to new-password, and check the token from the link on your server before you save anything.",
      "onSignUp gets the email and password, then onProfile gets the name, age and interests. Check them again on your server.",
      "Forgot password says the same thing whether or not there is an account. Answer the same way for a wrong email and a wrong password.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Return nothing when it worked, or the message to show. Required."],
      ["onSignUp", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Make the account. Required."],
      ["onProfile", "(profile: { name: string; age: number; interests: string[] }) => Promise<string | { error: string } | void>", "", "Save the answers to the three questions. Required."],
      ["onSendLink", "(email: string) => Promise<string | { error: string } | void>", "", "Email a reset link. It also runs when they ask for it again. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onDone", "() => void", "", "Logged in, or signed up. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["images", "GalleryImage[]", "eight drawings", "src or art, alt, width and height for each picture."],
      ["captions", "string[]", "a line for each set", "Under the pictures, in order. Empty when you pass your own images."],
      ["interests", "InterestGroup[]", "four groups", "title and options for each group in the last question."],
      ["minInterests", "number", "3", "How many they pick before they can go on."],
      ["minAge", "number", "13", "The youngest age that can sign up."],
      ["defaultStep", "GalleryAuthStep", "\"log-in\"", "Where it starts: log-in, sign-up, create-password, name, age, interests, done, reset, sent, new-password or changed."],
      ["defaultEmail", "string", "", "Fills in the email. Pass it when it starts on create-password, sent or new-password."],
      ["onStepChange", "(step: GalleryAuthStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the bottom."],
      ["logo", "ReactNode", "the Plain mark", "Your mark, at the top. In the sign up a ring that fills takes its place."],
      ["contactHref", "string", "", "Shows Need help? under the reset, with a link."],
      ["homeHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "circuit-auth-screen",
    title: "Circuit auth",
    category: "auth",
    description: "A small card on a page where light runs along faint traces: email first, then a password, a code or a passkey, sign up and a password reset.",
    summary: "A small card where light runs along faint traces.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { CircuitAuthScreen } from "@/components/screens/circuit-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <CircuitAuthScreen
      appName="Acme"
      onLogIn={(details) => post("/api/log-in", details, "That email and password don't match")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onSendCode={(email, reason) => post("/api/send-code", { email, reason }, "The code could not be sent. Try again.")}
      onCode={(details) => post("/api/check-code", details, "That code is wrong")}
      onNewPassword={(details) => post("/api/new-password", details, "The password was not changed. Try again.")}
      onProvider={(provider) => post("/api/log-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all eleven steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "Pass onPasskey to show the passkey link. Your function asks the browser for the passkey and checks it on your server.",
      "The code has six digits, sends itself when the last one is typed, and can be sent again after 30 seconds.",
      "The light on the traces is drawn on canvases. It stops when the tab is hidden or the lines are off screen, and there is none for someone who asked for less motion.",
      "Pass highlights to say what your own product does beside the sign up. They change every seven seconds, wait under the pointer and stop with the button. Pass an empty list to leave them out.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. The font is Geist, installed with it.",
      "The first step checks only that the email looks like one, so nobody can use it to find out who has an account. Answer the same way for a wrong email and a wrong password.",
      "Your server has to check the password rule too, and end other sessions when signOutOthers is true.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Return nothing when it worked, or the message to show. Required."],
      ["onSignUp", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Make the account and email a code. Required."],
      ["onSendCode", "(email: string, reason: CodeReason) => Promise<string | { error: string } | void>", "", "Email a code. The reason is log-in, sign-up or reset. It also runs when they ask for it again. Required."],
      ["onCode", "(details: { email: string; code: string; reason: CodeReason }) => Promise<string | { error: string } | void>", "", "Check the code. Required."],
      ["onNewPassword", "(details: { password: string; signOutOthers: boolean }) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onPasskey", "() => Promise<string | { error: string } | void>", "", "Ask the browser for a passkey. Without it there is no passkey."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Called with the one that was pressed. Without it the buttons are hidden. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["providers", "Provider[]", "[\"microsoft\", \"gitlab\", \"github\", \"google\"]", "Which buttons, in order."],
      ["onDone", "() => void", "", "Signed in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["highlights", "Highlight[]", "three samples", "icon, title, label and detail for each one beside the sign up."],
      ["defaultStep", "CircuitAuthStep", "\"log-in\"", "Where it starts: log-in, password, methods, code, passkey, sign-up, verify, forgot, reset-code, new-password or changed."],
      ["defaultEmail", "string", "", "Fills in the email. Pass it when it starts on a step after the email."],
      ["onStepChange", "(step: CircuitAuthStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top."],
      ["logo", "ReactNode", "", "Your mark, 20px, beside the name."],
      ["homeHref, supportHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "dark",
  },
  {
    name: "lattice-auth-screen",
    title: "Lattice auth",
    category: "auth",
    description: "Log in and sign up beside a column of woven strings and moving tiles: password, SSO, a code from an email, and a new password by link.",
    summary: "Log in beside woven strings and moving tiles.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { LatticeAuthScreen } from "@/components/screens/lattice-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <LatticeAuthScreen
      appName="Acme"
      onLogIn={(details) => post("/api/log-in", details, "That email and password don't match")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onVerify={(code) => post("/api/verify", { code }, "That code is wrong or too old")}
      onResendCode={(email) => post("/api/send-code", { email }, "The email could not be sent. Try again.")}
      onSendLink={(email) => post("/api/send-link", { email }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onSso={(email) => post("/api/sso", { email }, "No company login is set up for that email")}
      onProvider={(provider) => post("/api/log-in/provider", { provider }, "That did not work. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all eight steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "The panel is drawn on a canvas by the file itself, with no images and no library. It stops when the tab is hidden or the panel is off screen, holds still for someone who asked for less motion, and is gone below 1024px.",
      "It has a look of its own, set at the top of the file: colours for light and dark, the colours of the strings and tiles, and Anybody and DM Sans. It changes nothing outside this screen.",
      "The link for a new password opens a page of yours. Render the same screen there with defaultStep set to new-password, and check the token from the link on your server before you save anything.",
      "The rules for a password are a list at the top of the file. Your server has to check them too.",
      "The reset never says whether there is an account. Answer the same way for a wrong email and a wrong password.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Return nothing when it worked, or the message to show. Required."],
      ["onSignUp", "(details: { email: string; password: string }) => Promise<string | { error: string } | void>", "", "Make the account and email a code that confirms the address. Required."],
      ["onVerify", "(code: string) => Promise<string | { error: string } | void>", "", "Check the code from that email. Required."],
      ["onResendCode", "(email: string) => Promise<string | { error: string } | void>", "", "Email a new code. Required."],
      ["onSendLink", "(email: string) => Promise<string | { error: string } | void>", "", "Email a link to set a new password. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onSso", "(email: string) => Promise<string | { error: string } | void>", "", "Send them to their company's own sign in page. Leave out to hide SSO."],
      ["onProvider", "(provider: Provider) => Promise<string | { error: string } | void>", "", "Leave out to hide the provider buttons. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["onDone", "() => void", "", "Signed in. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["appName", "string", '"Plain UI"', "Your name, on the sign up button and the last step."],
      ["logo", "React.ReactNode", "", "Your mark, above the title. Size it in em: it is 48px, and 32px on a phone."],
      ["providers", "Provider[]", '["github", "gitlab", "chatgpt", "google"]', "The buttons under the form, in order. SSO is added after them."],
      ["defaultStep", "LatticeAuthStep", '"log-in"', "Where it starts: log-in, sso, sign-up, verify, reset, sent, new-password or done."],
      ["defaultEmail", "string", '""', "Fills the email in."],
      ["onStepChange", "(step: LatticeAuthStep) => void", "", "Called with each new step."],
      HISTORY,
      ["caption", "string | null", '"The woven\\nsystem"', "Two short lines beside the strings. null leaves them out."],
      ["homeHref", "string", '"/"', "Where the mark goes."],
      ["termsHref", "string", '"/terms"', "Your terms."],
      ["privacyHref", "string", '"/privacy"', "Your privacy policy."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "dark",
  },
  {
    name: "dialog-auth-screen",
    title: "Dialog auth",
    category: "auth",
    description:
      "Log in, sign up and first set up in a rounded card over your app, blurred and dimmed, then plain cards for the password, second step, codes and reset.",
    summary: "Log in from a rounded card over your app.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { DialogAuthScreen } from "@/components/screens/dialog-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

/* Your server answers { verify: ["app"] } when it wants a second step. */
async function postPassword(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
  const { verify }: { verify?: ("app" | "email" | "sms")[] } = await response.json()
  if (verify) return { verify }
}

export function LogInPage() {
  const router = useRouter()

  return (
    <DialogAuthScreen
      appName="Acme"
      onPassword={(details) => postPassword("/api/log-in", details, "Incorrect email address or password")}
      onSendCode={(email, method) => post("/api/send-code", { email, method }, "The code could not be sent. Try again.")}
      onSecondStep={(code, method) => post("/api/second-step", { code, method }, "That code is wrong or too old.")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onVerify={(email, code) => post("/api/verify-email", { email, code }, "That code is wrong or too old.")}
      onSetPassword={(password) => post("/api/password", { password }, "The password was not saved. Try again.")}
      onProfile={(profile) => post("/api/profile", profile, "That was not saved. Try again.")}
      onSendReset={(email) => post("/api/send-reset", { email }, "The code could not be sent. Try again.")}
      onCheckReset={(email, code) => post("/api/check-reset", { email, code }, "That code is wrong or too old.")}
      onNewPassword={(password) => postPassword("/api/new-password", { password }, "The password was not changed. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "Use it for a product people keep open all day, where the way in should feel like part of the app. Pass your own app through backdrop, or keep the drawing.",
      "Start it on \"sign-up\" from your sign up page, with defaultStep.",
      "Every callback returns nothing when it worked, or a message to show.",
      "Return { verify: [\"app\", \"email\"] } from onPassword to ask for a second step.",
      "The login and the reset never say whether an account exists. Your server has to do the same.",
      "backdrop is hidden from screen readers and cannot be focused. Pass a still picture of your app, not live data.",
      "Passwords need 8 characters and codes are 6 digits. Check both on your server too.",
    ],
    props: [
      ["onEmail", "(email) => Promise<string | { error: string } | void>", "", "Runs before the password step."],
      ["onPassword", "({ email, password }) => Promise<string | { error: string } | { verify } | void>", "", "Checks the email and password. Required."],
      ["onSendCode", '(email, "email" | "sms") => Promise<string | { error: string } | void>', "", "Sends a second step code. Required."],
      ["onSecondStep", "(code, method) => Promise<string | { error: string } | void>", "", "Checks the second step code. Required."],
      ["onSignUp", "(details) => Promise<string | { error: string } | void>", "", "Keeps the name, email and country and emails a code. Required."],
      ["onVerify", "(email, code) => Promise<string | { error: string } | void>", "", "Checks the code for a new email. Required."],
      ["onSetPassword", "(password) => Promise<string | { error: string } | void>", "", "Saves the first password. Required."],
      ["onProfile", "(profile) => Promise<string | { error: string } | void>", "", "Saves the set up answers. Required."],
      ["onSendReset", "(email) => Promise<string | { error: string } | void>", "", "Emails a reset code. Required."],
      ["onCheckReset", "(email, code) => Promise<string | { error: string } | void>", "", "Checks the reset code. Required."],
      ["onNewPassword", "(password) => Promise<string | { error: string } | { verify } | void>", "", "Saves the new password. Required."],
      ["onProvider", "(provider) => Promise<string | { error: string } | void>", "", "Starts a provider sign in. Leave out to hide the buttons. If it opens the provider's own page, go there and never answer: an answer runs onDone."],
      ["onDone", "() => void", "", "Signed in. If they come back with the Back button, the flow starts on its first step."],
      ["appName", "string", '"Plain UI"', "The name in the titles and under the mark."],
      ["logo", "ReactNode", "", "Your mark, drawn at 1em."],
      ["backdrop", "ReactNode", "", "What is behind the card, blurred."],
      ["providers", "Provider[]", '["google", "microsoft", "apple"]', "Buttons on the log in."],
      ["signUpProviders", "Provider[]", '["google"]', "Buttons on the sign up."],
      ["countries", "{ value, label }[]", "", "The country list on sign up."],
      ["fields", "{ value, label }[]", "", "Kinds of work in the set up."],
      ["roles", "{ value, label }[]", "", "Roles in the set up."],
      ["teamSizes", "string[]", "", "Team size choices in the set up."],
      ["defaultStep", "DialogAuthStep", '"log-in"', "Where it starts: log-in, password, method, app-code, email-code, sign-up, verify, set-password, profile, reset-code, new-password or done."],
      ["defaultEmail", "string", '""', "Fills the email."],
      ["defaultMethods", "TwoStep[]", '["app", "email", "sms"]', "The ways offered when it starts on a second step."],
      ["onStepChange", "(step) => void", "", "Called with each new step."],
      HISTORY,
      ["homeHref", "string", '"/"', "Where the mark goes."],
      ["termsHref", "string", '"/terms"', "Terms of use."],
      ["privacyHref", "string", '"/privacy"', "Privacy policy."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 760,
    mode: "light",
  },
  {
    name: "lilac-auth-screen",
    title: "Lilac auth",
    category: "auth",
    description: "Log in and sign up on a quiet lavender page: passkeys, a two step code, backup codes, a new password by link and a workspace to name.",
    summary: "Passkeys, codes and passwords on a quiet lavender page.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { LilacAuthScreen } from "@/components/screens/lilac-auth-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return problem
}

export function LogInPage() {
  const router = useRouter()

  return (
    <LilacAuthScreen
      appName="Acme"
      onLogIn={async (details) => {
        const response = await fetch("/api/log-in", { method: "POST", body: JSON.stringify(details) })
        if (!response.ok) return "That email and password do not match"
        return { next: "two-factor" }
      }}
      onCode={(code, trust) => post("/api/code", { code, trust }, "That code is wrong")}
      onBackupCode={(code) => post("/api/backup-code", { code }, "That code is wrong")}
      onCheckLink={(reason, trust) => post("/api/check-link", { reason, trust }, "Open the link in the email first")}
      onSendLink={(email, reason) => post("/api/send-link", { email, reason }, "The email could not be sent. Try again.")}
      onNewPassword={(password) => post("/api/new-password", { password }, "The password was not changed. Try again.")}
      onSignUp={(details) => post("/api/sign-up", details, "The account was not made. Try again.")}
      onWorkspace={(details) => post("/api/workspace", details, "That short name is taken")}
      onSetUpCode={(code) => post("/api/two-factor", { code }, "That code is wrong")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all nineteen steps, with their errors and waits. Use it on your sign up page too, with defaultStep set to sign-up.",
      "onLogIn can answer { next: \"two-factor\" }, \"passkey\" or \"verify-device\" to ask for more. Answer nothing to let them in.",
      "Pass onPasskey and onAddPasskey to show the passkey button and the step that offers one. The browser call is yours to make.",
      "setupKey, qr and backupCodes come from your server. The screen makes no secrets and draws no QR code of its own.",
      "The links for a new password and for a new device open pages of yours. Render this screen there with defaultStep set to new-password or verify-device, and check the token on your server first.",
      "Answer the same way for a wrong email and a wrong password, and for a reset with and without an account.",
      "Under 540px the card is gone and the page is white.",
      "It has a look of its own, set at the top of the file, with colours for light and dark. It uses Instrument Sans and changes nothing outside this screen.",
    ],
    props: [
      ["onLogIn", "(details: { email: string; password: string }) => Promise<string | { error: string } | { next } | void>", "", "Check the email and password. next is two-factor, passkey or verify-device. Required."],
      ["onCode", "(code: string, trust: boolean) => Promise<string | { error: string } | { next } | void>", "", "The six digits from their app, and the box to trust this device. Required."],
      ["onBackupCode", "(code: string) => Promise<string | { error: string } | { next } | void>", "", "One of the codes they saved. Required."],
      ["onPasskey", "() => Promise<string | { error: string } | void>", "", "Ask the browser for a passkey and check it. Without it passkeys are hidden."],
      ["onCheckLink", "(reason: \"device\" | \"email\", trust: boolean) => Promise<string | { error: string } | void>", "", "They say they opened the link. Required."],
      ["onSendLink", "(email: string, reason: LilacAuthLink) => Promise<string | { error: string } | void>", "", "Email a link. The reason is device, email or reset. Required."],
      ["onNewPassword", "(password: string) => Promise<string | { error: string } | void>", "", "Save the new password. Required."],
      ["onSignUp", "(details: { firstName, lastName, email, password }) => Promise<string | { error: string } | void>", "", "Make the account and email a link that confirms the address. Required."],
      ["onWorkspace", "(details: { company: string; handle: string }) => Promise<string | { error: string } | void>", "", "The company's name and the short name of its workspace. Required."],
      ["onSetUpCode", "(code: string) => Promise<string | { error: string } | void>", "", "Turn two step sign in on with the first code. Required."],
      ["onAddPasskey", "() => Promise<string | { error: string } | void>", "", "Make a passkey. Without it that step is skipped."],
      ["onDone", "() => void", "", "Logged in, or done signing up. Go to the app. If they come back with the Back button, the flow starts on its first step."],
      ["defaultStep", "LilacAuthStep", "\"log-in\"", "Where it starts: log-in, two-factor, backup-code, passkey, verify-device, reset, reset-sent, new-password, password-changed, sign-up, sign-up-password, verify-email, email-verified, company, handle, set-up-code, backup-codes, add-passkey or done."],
      ["defaultEmail", "string", "", "Fills in the email."],
      ["minPassword", "number", "10", "The shortest password a new account takes."],
      ["setupKey", "string", "", "The secret to type into an authenticator app."],
      ["qr", "ReactNode", "", "The QR code of that secret."],
      ["backupCodes", "string[]", "[]", "The single use codes to save."],
      ["onStepChange", "(step: LilacAuthStep) => void", "", "Called with each new step."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name of your app."],
      ["logo", "ReactNode", "", "Your mark, about 32px."],
      ["homeHref, passkeyHelpHref, guideHref, helpHref, termsHref, privacyHref", "string", "a path or #", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "preview-onboarding-screen",
    title: "Preview onboarding",
    category: "onboarding",
    description: "Set up a workspace in five steps beside a drawing of the app, which zooms to the part being filled in and shows what is typed.",
    summary: "Five steps beside a drawing of the app.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PreviewOnboardingScreen } from "@/components/screens/preview-onboarding-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: problem }
}

export function OnboardingPage({ email }: { email: string }) {
  const router = useRouter()

  return (
    <PreviewOnboardingScreen
      appName="Acme"
      email={email}
      handlePrefix="app.acme.com/"
      onProfile={({ firstName, lastName, updates }) => post("/api/profile", { firstName, lastName, updates }, "Your profile was not saved. Try again.")}
      onCheckHandle={(handle) => post("/api/handle", { handle }, "That handle is taken. Try another one.")}
      onWorkspace={({ company, handle, country }) => post("/api/workspace", { company, handle, country }, "The workspace was not saved. Try again.")}
      onConnect={(provider, sharing) => post("/api/connect", { provider, sharing }, "That account did not connect. Try again.")}
      onInvite={(invites) => post("/api/invites", { invites }, "The invites were not sent. Try again.")}
      onSetup={() => post("/api/workspace/setup", {}, "Your workspace could not be made. Try again.")}
      onTrial={() => post("/api/trial", {}, "The trial did not start. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has the whole flow: profile, workspace, connected account, what it is for, invites, the wait, the trial and a last page. Each has its errors and waits, and going back keeps the answers.",
      "The drawing is code, with no images. It lifts out the part being filled in: their name at the bottom of the menu, the company at the top, the lists they get, and the people they invite.",
      "At the end the drawing opens to the whole window and its grey bars turn into words while onSetup runs. If onSetup fails, a message and a button to try again take the place of the wait.",
      "On a tablet the drawing is a strip over the form. On a phone it is gone and the form stands alone. The end fills the window on all of them.",
      "A callback may be async. It fails by throwing or by answering { error }, and the message shows on the step with the answers kept.",
      "photo and companyLogo come as files. JSON leaves files out, so send them with FormData or upload them first.",
      "onConnect has to answer once the account is connected, so open the provider's page in a popup. For a full page redirect, come back with defaultStep and defaultAnswers.",
      "Connect Google and Connect Microsoft come from provider-buttons. The logos sit on a small white tile, because their colours are hard to see on blue.",
      "It has a look of its own, set at the top of the file: colours for light and dark, and Inter. It changes nothing outside this screen.",
      "The check of a handle here is only about its letters. Your server has to check it too, and every address that is invited.",
    ],
    props: [
      ["onProfile", "(answers: { firstName: string; lastName: string; photo: File | null; updates: boolean }) => SaveAnswer", "", "Save the first step. photo is a File or null."],
      ["onCheckHandle", "(handle: string) => SaveAnswer", "", "Runs before onWorkspace. Answer { error } when the handle is taken, and it shows under the handle."],
      ["onWorkspace", "(answers: { company: string; companyLogo: File | null; handle: string; country: string; heardFrom: string }) => SaveAnswer", "", "Save the second step."],
      ["onConnect", "(provider: Provider, sharing: string) => SaveAnswer", "", "Connect the account, and answer when that is done. sharing is the id of the choice."],
      ["onCustomize", "(answers: { use: string; work: string; team: string }) => SaveAnswer", "", "Save what they use it for. team is only filled in when they picked Other."],
      ["onInvite", "(invites: Invite[]) => SaveAnswer", "", "Send the invites. Each has an email and a role. It does not run when they skip."],
      ["onSetup", "(answers: PreviewOnboardingAnswers) => SaveAnswer", "", "Make the workspace. The drawing fills in while this runs."],
      ["onTrial", "() => SaveAnswer", "", "Start the trial."],
      ["onDone", "(answers: PreviewOnboardingAnswers) => void", "", "The workspace is ready. Go to the app."],
      ["email", "string", "", "The address of the account. It shows and cannot be changed."],
      ["handlePrefix", "string", "\"app.plainui.dev/\"", "Comes before the handle, as the address of the workspace."],
      ["countries", "string[]", "a sample list", "For the billing country."],
      ["providers", "Provider[]", "[\"google\", \"microsoft\"]", "Which accounts can be connected, in order."],
      ["sharing", "Sharing[]", "two choices", "id, title and text for who sees what of a connected inbox. The first one starts chosen."],
      ["uses", "Use[]", "nine samples", "label, work and lists for each thing it can be used for. work is the second question, lists are what the workspace starts with. Other is added at the end."],
      ["roles", "string[]", "[\"Member\", \"Admin\"]", "For the people they invite. The first one is chosen."],
      ["words", "PreviewWords", "sample words", "The words in the drawing: sources for the two pills on the connect step, and the rest in place of the bars at the end."],
      ["plan", "string", "\"Team\"", "The plan the trial is for."],
      ["trialDays", "number", "14", "Pass 0 to leave the trial out."],
      ["defaultStep", "PreviewOnboardingStep", "\"profile\"", "Where it starts: profile, workspace, sync, sync-check, customize, invite, setup, trial or done."],
      ["defaultAnswers", "Partial<PreviewOnboardingAnswers>", "", "Answers you have already. Pass them when it starts on a later step."],
      ["onStepChange", "(step: PreviewOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top and in the text."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["owner", "string", "appName", "Who owns the product, in the line at the bottom."],
      ["homeHref, privacyHref, termsHref, supportHref, signOutHref", "string", "a path of that name", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "focus-onboarding-screen",
    title: "Focus onboarding",
    category: "onboarding",
    description: "One centred column and one thing per step: a workspace, a light or dark style that changes the screen, a command menu to try with the real keys, GitHub, invites and updates.",
    summary: "One centred column, one thing per step.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { FocusOnboardingScreen } from "@/components/screens/focus-onboarding-screen"

async function post(url: string, body: object, error: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error }
}

export function WelcomePage({ email }: { email: string }) {
  const router = useRouter()

  return (
    <FocusOnboardingScreen
      appName="Acme"
      email={email}
      urlPrefix="acme.com/"
      onLogOut={() => router.push("/log-out")}
      onWorkspace={(workspace) => post("/api/workspaces", workspace, "That address is taken. Try another one.")}
      onSetUp={(workspace) => post("/api/workspaces/set-up", workspace, "Your workspace is not ready yet.")}
      onThemeChange={(theme) => document.documentElement.classList.toggle("dark", theme === "dark")}
      onConnect={() => post("/api/github", {}, "GitHub was not connected. Try again.")}
      onInvite={(emails) => post("/api/invites", { emails }, "The invites were not sent. Try again.")}
      onUpdates={(ids) => post("/api/updates", { ids }, "That was not saved. Try again.")}
      onDone={() => router.push("/issues")}
    />
  )
}`,
    notes: [
      "One install has all eleven steps, with their errors and waits. It starts where the account exists already, so put it behind your sign up.",
      "Picking a style changes this screen at once and calls onThemeChange. It never touches the html element. Change the mode of your app in that callback. Until they pick, the screen has the mode of your page.",
      "The command menu is the real one from the kit. Command K or Ctrl K opens it, and so does a tap on the keys. Letters filter, the arrow keys move, Enter runs, and Escape clears the text and then closes. Nothing is saved by the actions in it, because there is no issue yet. The one that changes the style works.",
      "The seven dots go back, and forward again as far as they have been. Every answer is kept. The current dot is darker than the ones behind it, and those are darker than the ones ahead.",
      "GitHub sends people away and back. When they return, render the screen with defaultStep set to connect and defaultAnswers with connected set to true.",
      "Leave out onSetUp, onConnect or onInvite and that step is gone, with its dot. The same goes for the updates, with an empty list and no follow.",
      "The address follows the name until they write their own. It takes small letters, numbers and single dashes. Your server has to check it too, and the message it answers shows under the address.",
      "The words about GitHub, the regions and the emails are samples. Change them to what your app does before you ship it, the one about reading code first of all.",
      "It has a look of its own, in two lists at the top of the file: light has every colour, dark the ones that differ. It changes nothing outside this screen. The font is Inter with its optical sizes, and it loads with the screen.",
    ],
    props: [
      ["onWorkspace", "(workspace: { name: string; url: string; region: string }) => SaveAnswer", "", "Make the workspace. Answer { error } when the address is taken. Required."],
      ["onSetUp", "(workspace: { name: string; url: string; region: string }) => SaveAnswer", "", "Fill the new workspace. The screen waits for it and shows Try again when it fails. Without it there is no such step."],
      ["onThemeChange", "(theme: \"light\" | \"dark\") => void", "", "Called on every pick, in the style step and in the command menu. Change the mode of your app here."],
      ["onConnect", "() => SaveAnswer", "", "Connect the code host. Without it there is no such step."],
      ["onInvite", "(emails: string[]) => SaveAnswer", "", "Send the invites. The addresses are checked, in small letters and with no doubles. Without it there is no such step."],
      ["onUpdates", "(ids: string[]) => SaveAnswer", "", "Save which emails they want."],
      ["onDone", "(answers: FocusOnboardingAnswers) => SaveAnswer", "", "Finished. Gets every answer: workspace, theme, command, connected, invited and updates. Go to the app. Required."],
      ["appName", "string", "\"Plain UI\"", "Used in the titles and the sentences."],
      ["logo", "ReactNode", "the Plain mark", "Your mark, as an svg that fills its box and takes the text colour."],
      ["intro", "string", "a sample line", "Under the welcome."],
      ["email", "string", "", "Who is logged in, at the top of the first step."],
      ["onLogOut", "() => void", "", "Shows Log out at the top of the first step."],
      ["urlPrefix", "string", "\"example.com/\"", "Before the address of the workspace."],
      ["regions", "{ value: string; label: string }[]", "United States, European Union", "Where the data can be stored. Pass an empty list to leave it out."],
      ["regionHelp", "ReactNode", "a sample line", "What the question mark opens."],
      ["commands", "FocusOnboardingCommand[]", "five samples", "id, label, icon, shortcut and keywords for each action in the menu. The screen adds one that changes the style."],
      ["host", "FocusOnboardingHost", "GitHub", "name, logo and points for the connect step."],
      ["updates", "{ id: string; title: string; text: string }[]", "two samples", "One switch for each. All of them start off."],
      ["follow", "{ title: string; text: string; link: string; href: string; icon?: ReactNode }", "", "One more row on the updates step, with a link that opens in a new tab."],
      ["tips", "FocusOnboardingTip[]", "three samples", "title, text and icon for the cells on the last step."],
      ["defaultStep", "FocusOnboardingStep", "\"workspace\"", "Where it starts: workspace, setting-up, welcome, style, command, command-try, command-done, connect, invite, updates or ready."],
      ["defaultAnswers", "Partial<FocusOnboardingAnswers>", "", "What is known already, such as the name of the company."],
      ["onStepChange", "(step: FocusOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "paper-onboarding-screen",
    title: "Paper onboarding",
    category: "onboarding",
    description: "A workspace setup on warm paper: a profile, three ways to use it, a workspace, invites, a trial and the desktop app.",
    summary: "A workspace setup on warm paper.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PaperOnboardingScreen } from "@/components/screens/paper-onboarding-screen"

async function save(step: string, body: object, problem: string) {
  const response = await fetch(\`/api/setup/\${step}\`, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: problem }
}

export function SetupPage() {
  const router = useRouter()

  return (
    <PaperOnboardingScreen
      appName="Acme"
      domain="acme.com"
      onWorkspace={(workspace) => save("workspace", workspace, "That name is taken. Try another one.")}
      onInvite={(invite) => save("invite", invite, "The invites were not sent. Try again.")}
      onPlan={(plan) => save("plan", { plan }, "The plan was not saved. Try again.")}
      onFinish={(answers) => save("finish", { ...answers, photo: undefined }, "We could not finish. Try again.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all eight steps, with their errors, waits and last message. It starts where the account already exists.",
      "What they pick on the second step decides the rest. A team names a workspace, invites people and sees the trial. Someone on their own says who is with them and what they want to keep. A school goes straight to the interests. Each entry in uses lists its own steps.",
      "Every step has a callback, and each one may be async. Throw, or answer an object with an error, and the step stays with what they typed and says why. All the answers come back in one object at the end.",
      "Card details go to onPlan and nowhere else. They are not in the answers and are gone when the step is. In a real app pass your payment provider's own fields as cardFields, so no card number reaches your code.",
      "The small print of the trial is in the trial prop. Write what your own billing does, and leave the step out with trial set to null.",
      "It comes with icons and no pictures. Pass pictures for the corner, the side of the interests and the page about the app, and art on a use or a company card, to use your own.",
      "The one in the corner waves a small flag on each new step and shows from 1024px up. The juggler beside the interests does too, and one of the things in the air jumps for each box that is ticked. All of it stands still for someone who asked for less motion.",
      "Going on without an answer is never blocked in silence. The button is pale, and pressing it says what is missing and goes to the field.",
      "It has a look of its own, set at the top of the file: colours for light and dark, and small corners. It changes nothing outside this screen. The font is the one of the device, so there is nothing to load.",
    ],
    props: [
      ["onDone", "(answers: PaperOnboardingAnswers) => void", "", "All is saved and the last message was shown. Go to the app."],
      ["onFinish", "(answers: PaperOnboardingAnswers) => SaveAnswer", "", "The last save, with everything they answered. It waits for this before it says all is set."],
      ["onProfile", "(profile: { name: string; photo: File | null; news: boolean }) => SaveAnswer", "", "Save the name and the photo. news is true when they ticked the box."],
      ["onUse", "(use: string) => SaveAnswer", "", "Called with the value of the card they picked."],
      ["onCompany", "(company: string) => SaveAnswer", "", "Called with others or alone, or the value of your own card."],
      ["onInterests", "(interests: string[]) => SaveAnswer", "", "The values they ticked. Empty when they skipped it."],
      ["onWorkspace", "(workspace: { name: string; icon: string }) => SaveAnswer", "", "Make the workspace. The page is covered while it runs. An error shows under the name. icon is empty when they kept the letter."],
      ["onInvite", "(invite: { emails: string[]; openToDomain: boolean }) => SaveAnswer", "", "Send the invites. emails may be empty."],
      ["onInviteLink", "() => string | Promise<string>", "", "Answers the link to copy. Without it there is no link button."],
      ["onPlan", "(plan: \"trial\" | \"free\", payment?: PaperPayment) => SaveAnswer", "", "Start the trial or stay free. payment comes with the trial only."],
      ["onGetApp", "() => SaveAnswer", "", "Start the download. Without it the step about the app is left out."],
      ["onCancel", "() => void", "", "Shows Cancel at the top."],
      ["onStepChange", "(step: PaperOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["defaultStep", "PaperOnboardingStep", "\"profile\"", "Where it starts: profile, use, company, interests, workspace, invite, plan or app."],
      ["defaultAnswers", "Partial<PaperOnboardingAnswers>", "", "What you know already, such as their name."],
      ["uses", "PaperUse[]", "three samples", "value, title, text, art and steps for each card on the second step."],
      ["companies", "PaperCompany[]", "two samples", "value, title, text and art. With invite set, the step for invites comes too."],
      ["interests", "PaperInterest[]", "fourteen samples", "value, label and icon for each box."],
      ["workspaceIcons", "PaperWorkspaceIcon[]", "nine icons", "value, label and icon for each choice beside the first letter."],
      ["trial", "PaperTrial | null", "a sample trial", "The name of the plan, the days, the price after them, the name of the free plan and the small print. Pass null to leave the step out."],
      ["cardFields", "ReactNode", "", "Your payment provider's own fields, in place of the card fields."],
      ["countries", "string[]", "thirteen samples", "The countries a card can be from."],
      ["domain", "string", "", "Their company's domain, such as acme.com. With it they can let everyone there join."],
      ["appPoints", "{ text: string; icon?: ReactNode }[]", "three samples", "The list on the step about the app."],
      ["termsHref, privacyHref", "string", "", "Links under the profile. Without them there is no line about the terms."],
      ["languages", "{ value: string; label: string }[]", "", "Shows the language menu."],
      ["language, onLanguageChange", "string, (language: string) => void", "", "The language that is picked, and what to do with a new one."],
      ["appName", "string", "\"Plain UI\"", "The name in the titles."],
      ["logo", "ReactNode", "", "Your mark, at the top of the first step and on the step about the app."],
      ["pictures", "{ host, interests, app: ReactNode }", "", "Your own pictures: the one in the corner, the large one beside the interests, and the one on the page about the app."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "plum-onboarding-screen",
    title: "Plum onboarding",
    category: "onboarding",
    description: "Set up a team workspace inside a dark plum app frame, while its empty sidebar fills in with the name, the people and the first channel.",
    summary: "A dark app frame that fills in as you answer.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PlumOnboardingScreen } from "@/components/screens/plum-onboarding-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: problem }
}

export function SetUpPage({ email, domain }: { email: string; domain: string }) {
  const router = useRouter()

  return (
    <PlumOnboardingScreen
      appName="Acme"
      email={email}
      domain={domain}
      inviteLink="https://acme.com/join/8f2k"
      pricingHref="/pricing"
      onWorkspace={(details) => post("/api/workspace", details, "There is a workspace with that name. Try another one.")}
      onProfile={({ name, photo }) => {
        const body = new FormData()
        body.set("name", name)
        if (photo) body.set("photo", photo)
        return fetch("/api/profile", { method: "POST", body }).then((response) => {
          if (!response.ok) return { error: "Your name was not saved. Try again." }
        })
      }}
      onInvite={(emails) => post("/api/invites", { emails }, "The invitations were not sent. Try again.")}
      onProject={(details) => post("/api/channels", details, "The channel was not made. Try again.")}
      onPlan={(plan) => post("/api/plan", { plan }, "The plan was not saved. Try again.")}
      onChangeEmail={() => router.push("/sign-up")}
      onDone={() => router.push("/")}
    />
  )
}`,
    notes: [
      "One install has the first page, the five questions and the finished state, with their errors and waits.",
      "The frame is part of the flow. The sidebar shows the name while they type it, then the people and the channel. It has a dim heading for each part that is still empty.",
      "The sidebar only repeats what is in the fields, so a screen reader skips it and hears the step and its title.",
      "A callback that saves can answer { error } with the message to show. The answers stay in the fields and focus goes back to the one to change.",
      "onInvite does not run when they skip. Addresses that are not whole turn red in the box, and Next waits until they are fixed or gone.",
      "Pass your own plans, and an empty list for no plan step. The prices here are samples.",
      "Leave domain out for an address like gmail.com, or anybody with that kind of address could join.",
      "photo is a File from their device, up to 5 MB. Check it again on your server.",
      "After the last step the button says what is opening, and onDone runs after 1.6 seconds. A press on it runs onDone at once.",
      "On a phone the sidebar is a strip at the top that fills in the same way.",
      "It has a look of its own, set at the top of the file: colours for light and dark, corners and the drawing. It changes nothing outside this screen. The font is Commissioner, installed with it.",
    ],
    props: [
      ["onDone", "(answers: PlumOnboardingAnswers) => void", "", "Everything is saved. Open the app."],
      ["onStart", "(details: { news: boolean }) => SaveAnswer", "", "They pressed the button on the first page."],
      ["onWorkspace", "(details: { workspace: string; openToDomain: boolean }) => SaveAnswer", "", "Make the workspace. Answer { error } when the name is taken."],
      ["onProfile", "(details: { name: string; photo: File | null }) => SaveAnswer", "", "Save who they are."],
      ["onInvite", "(emails: string[]) => SaveAnswer", "", "Send the invitations. It does not run when they skip."],
      ["onProject", "(details: { project: string; channel: string }) => SaveAnswer", "", "Make the first channel. channel is the name of it, such as spring-launch."],
      ["onPlan", "(plan: string) => SaveAnswer", "", "Save the plan, or open your checkout."],
      ["onContacts", "() => Promise<string[] | { error: string }>", "", "Lets them pick people from Google. Answer with the addresses. Without it the link is hidden."],
      ["onChangeEmail", "() => void", "", "Go back to your sign up. Without it the box about another email is hidden."],
      ["onStepChange", "(step: PlumOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["defaultStep", "PlumOnboardingStep", "\"welcome\"", "Where it starts: welcome, workspace, name, team, project, plan or ready."],
      ["defaultAnswers", "Partial<PlumOnboardingAnswers>", "", "What you know already, such as a name from their Google account."],
      ["email", "string", "", "The address they signed up with, on the first page."],
      ["domain", "string", "", "Their company's email domain. Shows the box that lets others with it join."],
      ["inviteLink", "string", "", "Shows the button that copies it."],
      ["plans", "PlumPlan[]", "two samples", "id, name, badge, price, unit, was, detail, action, points and featured for each plan."],
      ["planNote", "string", "a sample line", "The small print under the plans."],
      ["pricingHref", "string", "", "Shows a link to your pricing page."],
      ["intro", "string", "a sample line", "Under the title of the first page."],
      ["newsLabel", "ReactNode", "a sample line", "The box about email on the first page. Pass null to leave it out."],
      ["appName", "string", "\"Plain UI\"", "The name on the first page and in the titles."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["contactHref", "string", "", "Shows Contact us on the first page."],
      ["termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["people", "string[]", "[]", "Up to four photos of people, for the picture on the first page."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "chunky-onboarding-screen",
    title: "Chunky onboarding",
    category: "onboarding",
    description: "The first minutes of a learning app: a small guide asks one question at a time from a speech bubble, answers what you pick, and gets the first lesson ready.",
    summary: "A small guide asks the questions in a learning app.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { ChunkyOnboardingScreen, type ChunkyAnswers } from "@/components/screens/chunky-onboarding-screen"

async function save(answers: ChunkyAnswers) {
  const response = await fetch("/api/onboarding", { method: "POST", body: JSON.stringify(answers) })
  if (!response.ok) return { error: "Your answer was not saved. Try again." }
}

export function WelcomePage() {
  const router = useRouter()

  return (
    <ChunkyOnboardingScreen
      appName="Acme"
      guideName="Pip"
      guide={(pose) => <img src={\`/mascot-\${pose}.webp\`} alt="" />}
      onAnswer={save}
      onReminders={async () => {
        if ((await Notification.requestPermission()) !== "granted") return { error: "Your browser said no. Choose Not now to go on." }
      }}
      onFinish={save}
      onDone={(answers) => router.push(\`/learn/\${answers.subject}\`)}
    />
  )
}`,
    notes: [
      "One install has all twelve steps: what to learn, a hello, seven steps that count in the bar, the wait while it saves, and the last page.",
      "Your mark speaks in a round until you pass a mascot of your own in guide. It is a function of what the mascot does: wave, ask, tada, pack or cheer. It jumps when you pick an answer.",
      "In every text, {subject}, {app} and {guide} are filled in. Put stars around a part of a reply to colour it, such as Seven days of that is *70 minutes*.",
      "An answer without a reply leaves the question in the bubble. A goal without one says how many minutes that makes in a week.",
      "The reminder step asks before the browser does. Allow calls onReminders when they go on, so ask for the permission there. Going on without an answer counts as Not now.",
      "A callback may be async. The screen waits for it, and shows the message when it throws or answers { error }. The answers stay. When onFinish fails, the button turns into Try again and the back arrow comes back.",
      "Everything they answered comes back in one object, after each question and at the end. A question they have not reached is null.",
      "The subjects come with a flag or a sign each. Pass art with your own, any element of about 80 by 60 pixels.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. The font is Baloo 2, and it installs with the screen.",
      "For someone who asked for less motion the guide stands still and the pages change at once. Nothing moves while the screen is scrolled away.",
    ],
    props: [
      ["onAnswer", "(answers: ChunkyAnswers, step: ChunkyOnboardingStep) => SaveAnswer", "", "Called after each question, before the next one comes. step is the one they just answered. Return nothing when it worked, or { error } with the message to show."],
      ["onReminders", "() => SaveAnswer", "", "They chose Allow and went on. Ask the browser for the permission here."],
      ["onFinish", "(answers: ChunkyAnswers) => SaveAnswer", "", "Make the course. The guide stacks books until this is done."],
      ["onDone", "(answers: ChunkyAnswers) => void", "", "The button on the last page. Go to the first lesson."],
      ["subjects", "ChunkySubject[]", "twelve samples", "value, label, detail, lang and art for each tile on the first page. detail is the name in its own language, and lang says which one that is."],
      ["sources, reasons, levels, starts", "ChunkyChoice[]", "samples", "value, label, detail, reply and art for each answer. A level without art gets bars that fill up a step at a time."],
      ["promises", "ChunkyPromise[]", "three samples", "title, text and art for each line of what they will get."],
      ["goals", "ChunkyGoal[]", "5, 10, 15 and 20 minutes", "minutes, label and reply for each daily goal."],
      ["lines", "Partial<Record<ChunkyOnboardingStep, string>>", "", "Other words for the title or the bubble of any step."],
      ["guide", "(pose: ChunkyPose) => ReactNode", "your mark", "Your mascot, for each thing it does: wave, ask, tada, pack or cheer."],
      ["guideName", "string", "the app name", "What the guide calls itself. Pip once you pass a guide."],
      ["languages", "{ value: string; label: string }[]", "", "Shows the language menu on the first page, from 1100px."],
      ["language, onLanguageChange", "string, (language: string) => void", "", "The language that is picked, and what to do with a new one."],
      ["defaultStep", "ChunkyOnboardingStep", "\"subject\"", "Where it starts: subject, hello, ready, source, reason, level, promise, goal, reminder, start, saving or done."],
      ["defaultAnswers", "Partial<ChunkyAnswers>", "", "What you know already, or what they answered before they left."],
      ["onStepChange", "(step: ChunkyOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name on the first page and in the questions."],
      ["logo", "ReactNode", "", "Your mark, before the name on the first page."],
      ["homeHref", "string", "\"/\"", "Where the name on the first page goes."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "rail-onboarding-screen",
    title: "Rail onboarding",
    category: "onboarding",
    description:
      "Somebody who sells a service sets up their listing beside a black rail with a tile for each chapter, and the tile fills with their own map, photo or offering.",
    summary: "Set up a listing beside a black rail of chapters.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { RailOnboardingScreen, type RailAnswers } from "@/components/screens/rail-onboarding-screen"

async function save(url: string, answers: RailAnswers) {
  const response = await fetch(url, { method: "PUT", body: JSON.stringify(answers) })
  if (!response.ok) return { error: "That was not saved. Try again." }
}

async function upload(file: File) {
  const response = await fetch("/api/photos", { method: "POST", body: file })
  if (!response.ok) return { error: "The photo was not saved. Try again." }
  const { url } = await response.json()
  return url as string
}

export function NewListingPage({ name, draft }: { name: string; draft?: Partial<RailAnswers> }) {
  const router = useRouter()

  return (
    <RailOnboardingScreen
      appName="Acme"
      personName={name}
      defaultAnswers={draft}
      onSave={(answers) => save("/api/listing/draft", answers)}
      onUpload={upload}
      onSubmit={(answers) => save("/api/listing", answers)}
      onExit={(answers) => save("/api/listing/draft", answers)}
      onDone={() => router.push("/listings")}
    />
  )
}`,
    notes: [
      "One install has the whole flow: the service, six chapters, the last look and the page after it is sent, with every dialog, error and wait.",
      "All answers are one object. onSave gets it on Next, so a draft can go on later through defaultAnswers and defaultStep. The steps of an offering are saved together, after its price, and the last step runs onSubmit instead. onExit also gets an offering that is only half done, as draft, and they go on with it.",
      "A photo shows at once from the file on the device. onUpload runs when they press Add, once for each file. Answer the address where you stored it. Without onUpload the address only works until the page closes, so read the file from photos in onSubmit.",
      "When a photo is removed, an offering that used it takes the cover. Sending is held back, with a line that names the chapter, when something they gave earlier is gone.",
      "Put what people sell on your site in services. Each one has an icon, the words for the questions, and the types an offering can have. Pass pictures by the id of a service to show your own in its place, and samplePhotos for the photos that wait on the photo page. The prices in them are examples, so write your own.",
      "A chapter in the rail opens again once they have been there. From the last page it leads straight back to the last page.",
      "Next looks off while something is missing, and still answers: it says what is missing and puts the focus there.",
      "The map is a drawing. It does not look up an address, so check the place on your server.",
      "The page after it is sent says that somebody reads the listing first. Change those lines in the file when you do not do that.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. The font, Wix Madefor Display, comes with the install.",
      "On a phone the rail lies above the sheet, and the dialogs come from the bottom. For someone who asked for less motion the steps only fade.",
    ],
    props: [
      ["onSave", "(answers: RailAnswers, step: RailOnboardingStep) => SaveAnswer", "", "Runs on Next with everything so far, but not on the last step, and once for all the steps of an offering, after its price. Throw or answer { error } to stay on the step with a message."],
      ["onUpload", "(file: File) => Promise<string | void | { error: string }>", "", "Stores one photo and answers its address. A photo that fails stays in the dialog."],
      ["onSubmit", "(answers: RailAnswers) => SaveAnswer", "", "Sends the listing in."],
      ["onExit", "(answers: RailAnswers) => SaveAnswer", "", "Keeps a draft. Without it there is no Save and exit."],
      ["onDone", "(answers: RailAnswers) => void", "", "The button on the last page. Go to your app."],
      ["personName", "string", "", "Whose account it is. The first letter is their tile, and the name is on the card at the end."],
      ["services", "RailService[]", "ten samples", "id, label, role, field, example, art and kinds for each one."],
      ["qualifications", "RailQualification[]", "three samples", "The questions about their background. Mark one optional to let them pass it."],
      ["tips", "Partial<Record<RailOnboardingStep, string[]>>", "a few for seven steps", "What Get tips shows. A step without tips has no button."],
      ["units", "string[]", "[\"session\", \"hour\", \"person\"]", "What a price is for."],
      ["currency", "string", "\"USD\"", "The code of the currency. Prices are whole numbers."],
      ["distanceUnit, maxRadius", "string, number", "\"mi\", 50", "The unit and the end of the slider for the area."],
      ["minPhotos, minOfferings", "number", "5, 1", "How many they need before they can go on."],
      ["maxPhotoSize", "number", "10000000", "In bytes. A larger file is refused with a message."],
      ["samplePhotos", "RailPhoto[]", "", "Shows Use samples in the photo dialog, for a demo."],
      ["defaultAnswers", "Partial<RailAnswers>", "", "A draft to go on with."],
      ["defaultStep", "RailOnboardingStep", "\"service\"", "Where it starts: service, start, years, qualifications, profiles, location, photos, title, expertise, offerings-intro, offerings, offering-kind, offering-photo, offering-title, offering-text, offering-price, requirements, submit or submitted."],
      ["onStepChange", "(step: RailOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "Read out for the mark, and named in the terms."],
      ["logo", "ReactNode", "the Plain mark", "Your mark. It takes the colour of the text."],
      ["homeHref, termsHref, rulesHref, cancellationHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["pictures", "Record<string, ReactNode>", "{}", "Your own picture for a service, by its id. It takes the place of the icon."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "deck-onboarding-screen",
    title: "Deck onboarding",
    category: "onboarding",
    description: "Three questions on a deck of cards inside the app, over a soft moving light, then a setup guide made from the answers, with a name for the store and a plan.",
    summary: "Three questions on cards, then a setup guide.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { DeckOnboardingScreen } from "@/components/screens/deck-onboarding-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: problem }
}

export function WelcomePage() {
  const router = useRouter()

  return (
    <DeckOnboardingScreen
      appName="Acme"
      trialEnds="January 11"
      onAnswers={(answers) => post("/api/setup", answers, "Your answers were not saved. Try again.")}
      onStoreName={(name) => post("/api/store", { name }, "That name is taken. Try another one.")}
      onPlan={(plan) => post("/api/plan", plan, "The plan was not started. Try again.")}
      onTask={(id) => {
        router.push(\`/setup/\${id}\`)
        return false
      }}
      onTaskDone={(id, done) => post("/api/setup/tasks", { id, done }, "That was not saved. Try again.")}
      onNavigate={(href) => router.push(href)}
      onDone={() => router.push("/")}
    />
  )
}`,
    notes: [
      "One install has all eight steps: the three questions, the wait after them, the setup guide, the box for the name, the plans and the last page. Each question is a step of its own, named by its id.",
      "Pass questions to ask your own. Two or more cards wait behind the first one, and it works with any number. An option with alone set, such as I will see later, clears the others.",
      "The guide is made from the answers. Pass guide to write yours: it gets the answers and returns groups of tasks. Keep the ids store-name and plan if you want the box for the name and the plans.",
      "The button of a task calls onTask. Send people to your own page there and return false, so the task stays open until it is done. Any other answer ticks it.",
      "For someone who comes back, save what onAnswers, onStoreName, onPlan and onTaskDone give you, and pass it in defaultAnswers with defaultStep set to guide.",
      "onDone runs from the last page and from the card under the guide, so a person can leave before all of it is done. It gets every answer, and the ids of the tasks that are done.",
      "The plans and their prices are samples. Pass your own, in the smallest unit of the currency, or an empty list for an app with no plans. The trial card goes with them.",
      "It has a look of its own, set at the top of the file: colours for light and dark, corners and shadows. It changes nothing outside this screen. The font is Inter, from a package that installs with it.",
      "The sidebar, the search and the bell stand for the app they are about to use. Give it your own links in nav and channels. The search box only shows when you pass onSearch.",
      "For someone who asked for less motion, the cards change with a short fade and the light stands still.",
    ],
    props: [
      ["onAnswers", "(answers: { picks: Record<string, string[]>; skipped: boolean }) => SaveAnswer", "", "The last question is answered, or they skipped them. Return { error } with a message when it was not saved."],
      ["onStoreName", "(name: string) => SaveAnswer", "", "Save the name of the store. Return { error } when it is taken."],
      ["onPlan", "(plan: { id: string; yearly: boolean }) => SaveAnswer", "", "Start the plan, or open your checkout."],
      ["onTask", "(id: string, which: \"action\" | \"second\") => SaveAnswer", "", "The button of a task was pressed. The task is ticked after it, unless it returns false."],
      ["onTaskDone", "(id: string, done: boolean) => SaveAnswer", "", "The circle before a task was pressed."],
      ["onDone", "(answers: DeckOnboardingAnswers) => void", "", "Setup is over, finished or not. Go to the app."],
      ["questions", "DeckOnboardingQuestion[]", "three samples", "id, title, text, many and options for each card. An option has id, label, text, icon and alone."],
      ["guide", "(picks: Record<string, string[]>) => DeckOnboardingGroup[]", "a sample guide", "The groups of the setup guide, made from the answers. A task has id, title, text, action, second and art."],
      ["plans", "DeckOnboardingPlan[]", "three samples", "id, name, text, monthly, yearly and features for each plan. Pass an empty list to leave them out."],
      ["currency", "string", "\"USD\"", "The currency of the plans."],
      ["trialEnds", "string", "", "The day the trial ends, in words."],
      ["helpHref", "string", "", "Shows Learn more after the text of each task."],
      ["nav, channels", "DeckOnboardingLink[]", "sample links", "The two lists in the sidebar: label, href and icon."],
      ["settingsHref", "string", "\"/settings\"", "The link at the bottom of the sidebar."],
      ["onNavigate", "(href: string) => void", "", "Hands the links to your router. Without it they load a page."],
      ["onSearch", "() => void", "", "Shows the search box, and its shortcut calls it too."],
      ["onNotifications", "() => void", "", "Shows the bell."],
      ["defaultStep", "DeckOnboardingStep", "the first question", "Where it starts: the id of a question, guide, name, plan or done."],
      ["defaultAnswers", "Partial<DeckOnboardingAnswers>", "", "What you know already: picks, skipped, storeName, plan and done."],
      ["onStepChange", "(step: DeckOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name in the bar."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["shopPhoto", "string", "", "The address of a photo of a shop, for the banners."],
      ["goodsPhotos", "string[]", "", "The addresses of up to three photos of goods, for the first task."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "lime-onboarding-screen",
    title: "Lime onboarding",
    category: "onboarding",
    description: "Open an account at a money company: the kind of account, country, what you can do there, a phone code, a date of birth, an address and the wait while it opens.",
    summary: "Open an account at a money company.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { LimeOnboardingScreen } from "@/components/screens/lime-onboarding-screen"

async function post(url: string, body: object, error: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error }
}

export function OpenAccountPage() {
  const router = useRouter()

  return (
    <LimeOnboardingScreen
      appName="Acme"
      onSave={(answers) => post("/api/onboarding", answers, "Your answers were not saved. Try again.")}
      onSendCode={(phone, channel) => post("/api/phone/send", { phone, channel }, "The code could not be sent. Try again.")}
      onCheckCode={(code, phone) => post("/api/phone/check", { code, phone }, "That code is wrong.")}
      onSearchAddress={async (query, country) => {
        const response = await fetch("/api/addresses?" + new URLSearchParams({ query, country }))
        if (!response.ok) throw new Error("No answer")
        return response.json()
      }}
      onOpen={(answers) => post("/api/account", answers, "Your account could not be opened. Your answers are kept.")}
      onNext={() => router.push("/add-money")}
      onDone={() => router.push("/overview")}
      onClose={() => router.push("/")}
    />
  )
}`,
    notes: [
      "One install has all thirteen steps, with their errors and waits. It starts where the account exists, so there is no login and no password in it.",
      "Every answer comes back in one object. onSave gets it after each step that asks something, onOpen and onDone get all of it. To let somebody go on later, keep it and pass it back as defaultAnswers with defaultStep.",
      "The date of birth has to be a real date, not in the future, at most 120 years ago and at least minAge years ago. Phone numbers and postcodes are checked by the rules of the country. Your server has to check all of it again.",
      "The countries are a sample: a flag, a dialling code, the length of a phone number, an example of a postcode and the pattern it has to match. Give a country regions to ask for a state too. Mark one unavailable to show it without letting anybody pick it.",
      "features can be a function of the country, so the list says what is true there. Don't promise something you can't do in a country.",
      "Without onSearchAddress they type the address into the form. Without onOpen there is no waiting page.",
      "Another code can be sent after 30 seconds. Count that on your server too. A number that was proved is not asked for again in the same visit.",
      "It has a look of its own, set at the top of the file: colours for light, for dark and for the two deep green pages. It changes nothing outside this screen. Inter and Mona Sans install with it.",
      "Icons stand on a lime round where a picture goes. Pass pictures for the key, the lock, the open lock and the chat, and art with your own account types.",
      "For less motion nothing slides, floats or fans out. Steps only fade.",
    ],
    props: [
      ["onSendCode", "(phone: LimeOnboardingAnswers[\"phone\"], channel: string) => SaveAnswer", "", "Send a code. It also runs when they ask for another one or pick another way. Answer { error } or throw to show a message. Required."],
      ["onCheckCode", "(code: string, phone: LimeOnboardingAnswers[\"phone\"]) => SaveAnswer", "", "Check the six digits. Answer { error } when they are wrong. Required."],
      ["onSave", "(answers: LimeOnboardingAnswers, step: LimeOnboardingStep) => SaveAnswer", "", "Save as they go. Called with all the answers so far when a step that asks something is done."],
      ["onSearchAddress", "(query: string, country: string) => Promise<LimeAddress[]> | LimeAddress[]", "", "Look an address up while they type, from three letters. Leave it out to go straight to the form."],
      ["onOpen", "(answers: LimeOnboardingAnswers) => SaveAnswer", "", "Open the account. The waiting page stays until it answers. Leave it out to go straight to the last page."],
      ["onDone", "(answers: LimeOnboardingAnswers) => void", "", "The button on the last page. Go to the app."],
      ["onNext", "(answers: LimeOnboardingAnswers) => void", "", "The row on the last page. Leave it out to hide the row."],
      ["onClose", "(answers: LimeOnboardingAnswers) => void", "", "The cross at the top. Leave it out to hide the cross."],
      ["accountTypes", "LimeAccountType[]", "personal and business", "id, title, text and art for each card. art fills a box of 96 by 84."],
      ["countries", "LimeCountry[]", "22 samples", "Where people can live, and whose dialling codes they can pick."],
      ["features", "LimeFeature[] | ((country: LimeCountry) => LimeFeature[])", "five samples", "What they can do there: id, icon, title, text and a link."],
      ["channels", "LimeChannel[]", "text, call and email", "The ways to get a code. The first is used until they pick another."],
      ["occupations", "string[]", "16 samples", "The answers to what they do for work."],
      ["accountNote, phoneNote", "ReactNode", "a sample line", "The small print under the account types and under the phone number."],
      ["minAge", "number", "18", "The youngest somebody can be, in years."],
      ["nextTitle, nextText", "string", "a sample line", "The words of the row on the last page."],
      ["defaultStep", "LimeOnboardingStep", "\"confirmed\"", "Where it starts: confirmed, account-type, country, features, phone, code, method, about, address, address-form, occupation, opening or done."],
      ["defaultAnswers", "Partial<LimeOnboardingAnswers>", "", "Answers from an earlier visit."],
      ["onStepChange", "(step: LimeOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top and in the texts."],
      ["logo", "ReactNode", "", "Your mark, before the name. On a phone it stands alone."],
      ["homeHref, helpHref, policyHref, countriesHref, securityHref, termsHref, privacyHref", "string", "a path of that name", "Where the links go."],
      ["pictures", "{ key, lock, \"open-lock\", chat: ReactNode }", "icons", "Your own picture for each one."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "tiles-onboarding-screen",
    title: "Tiles onboarding",
    category: "onboarding",
    description: "Start in a product with two sides on wide grids of tiles: pick a side, say who you are, choose what to make from tiles, pick a plan, then take a tour or set up a first agent.",
    summary: "Pick a side, a goal and a plan from tiles.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { TilesOnboardingScreen } from "@/components/screens/tiles-onboarding-screen"

async function post(url: string, body: object, error: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error }
}

export function WelcomePage() {
  const router = useRouter()

  return (
    <TilesOnboardingScreen
      appName="Acme"
      onSave={(answers, step) => post("/api/onboarding", { answers, step }, "That was not saved. Try again.")}
      onPlan={(plan, yearly) => post("/api/plan", { plan, yearly }, "That plan could not be started. Try again.")}
      onSetup={(answers) => post("/api/workspace", answers, "The setup stopped before it was done. Try again.")}
      onCreateAgent={(agent) => post("/api/agents", agent, "The agent was not made. Try again.")}
      onDone={() => router.push("/home")}
      plansHref="/pricing"
      termsHref="/terms/sharing"
    />
  )
}`,
    notes: [
      "One install has all thirteen steps, with their errors and waits. It starts where the account exists, so there is no login in it.",
      "The side they pick decides the rest. A side that ends with \"tour\" also asks what they want to make, then shows a tour and asks about sharing. A side that ends with \"agent\" sets up a first agent in three steps, and the cross leaves that for later.",
      "Every answer comes back in one object. onSave gets it after each question, onSetup and onDone get all of it. A skipped question is null. To let somebody go on later, keep it and pass it back as defaultAnswers with defaultStep.",
      "A press on a tile with one answer goes to the next question. With the keyboard the arrows only choose, and Continue or Enter goes on.",
      "The plans, their prices and the offer are samples. Put your own in, or pass an empty list to leave the step out. Prices are in the smallest unit of the currency.",
      "They have to say they are of age before they go on. Your server has to check that too.",
      "Pass photos of what people make in pictures. They fill the tiles and the wall behind the last steps, which are plain without them. Give your own uses an art of 144 by 100. A gradient square is a base colour and a few soft spots.",
      "The app behind the last steps is only for show. It shows their name, the side they picked and what they chose, and a screen reader skips it.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. Inter and Mona Sans install with it.",
      "For less motion the tiles, the gradients and the wall of pictures stay still. Steps only fade.",
    ],
    props: [
      ["onSave", "(answers: TilesOnboardingAnswers, step: TilesOnboardingStep) => SaveAnswer", "", "Save as they go. Called after each question with everything so far. The next step waits for it. Answer { error } or throw to show a message."],
      ["onPlan", "(plan: string, yearly: boolean) => SaveAnswer", "", "Start the plan, or open the checkout. It does not run when they skip."],
      ["onSetup", "(answers: TilesOnboardingAnswers) => SaveAnswer", "", "Make the workspace. The waiting page stays until it answers. Leave it out to have no waiting page."],
      ["onCreateAgent", "(agent: TilesOnboardingAgent) => SaveAnswer", "", "Make the first agent, with its type, use, name, goal and textOnly."],
      ["onDone", "(answers: TilesOnboardingAnswers) => void", "", "The button on the last page. Go to the app."],
      ["platforms", "TilesOnboardingPlatform[]", "Studio and Agents", "The sides of your product: value, label, text, glow, features and how it ends. The first starts chosen."],
      ["languages", "{ value: string; label: string }[]", "nine samples", "The languages they can pick. The first starts chosen."],
      ["sources", "TilesOnboardingOption[]", "15 samples", "How they heard of you: value, label and icon. A \"\\n\" in a label breaks the line."],
      ["roles", "TilesOnboardingOption[]", "eight samples", "Who they are."],
      ["uses", "TilesOnboardingOption[]", "ten samples", "What they can make. art is the picture on the tile, icon stands beside the name later."],
      ["plans", "TilesOnboardingPlan[]", "six samples", "The plans. price null means they have to ask. firstMonth strikes the price through. Pass an empty list to leave the step out."],
      ["currency", "string", "\"USD\"", "The currency of the prices."],
      ["yearlyNote", "string", "\"2 months on us\"", "Beside the switch to pay by the year. The switch shows when a plan has a yearly price."],
      ["planNote", "{ title: string; text: string } | null", "a sample", "The note under the plans. Pass null to leave it out."],
      ["points", "{ text: string; icon: ReactNode }[]", "three samples", "The lines of the tour."],
      ["agentTypes", "TilesOnboardingAgentType[]", "three samples", "The kinds of agent. chat shows how one talks. Without it the kind is a plain row."],
      ["agentUses", "TilesOnboardingOption[]", "seven samples", "What an agent can help with."],
      ["plansHref", "string", "", "Shows a link to all your plans."],
      ["termsHref", "string", "\"/terms\"", "The terms for sharing work."],
      ["defaultStep", "TilesOnboardingStep", "\"platform\"", "Where it starts: platform, about, source, role, uses, plan, setup, tour, sharing, agent-type, agent-use, agent or done."],
      ["defaultAnswers", "Partial<TilesOnboardingAnswers>", "", "Answers from an earlier visit."],
      ["onStepChange", "(step: TilesOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "Your name, in the titles and in the app at the end."],
      ["logo", "ReactNode", "", "Your mark, in the app at the end."],
      ["pictures", "string[]", "[]", "Addresses of photos of what people make, for the tiles and the wall behind the last steps."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "mosaic-onboarding-screen",
    title: "Mosaic onboarding",
    category: "onboarding",
    description: "The first minutes of an app that is a wall of pictures: a card asks a name, a gender, a country and a language, then lets you pick what you like by its picture while the dimmed wall behind it changes to match.",
    summary: "Pick what you like from a wall of pictures.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { MosaicOnboardingScreen, type MosaicAnswers, type MosaicInterest } from "@/components/screens/mosaic-onboarding-screen"

async function save(answers: MosaicAnswers) {
  const response = await fetch("/api/onboarding", { method: "POST", body: JSON.stringify(answers) })
  if (!response.ok) return { error: "Your answer was not saved. Try again." }
}

export function WelcomePage({ email, interests, wall }: { email: string; interests: MosaicInterest[]; wall: string[] }) {
  const router = useRouter()

  return (
    <MosaicOnboardingScreen
      appName="Acme"
      email={email}
      interests={interests} // { value: "cats", label: "Cats", picture: "/cats.jpg", more: ["/cats-2.jpg"] }
      wall={wall}
      onAnswer={save}
      onFinish={save}
      onDone={() => router.push("/")}
    />
  )
}`,
    notes: [
      "One install has all seven steps: the name, the gender, a page for your own words, the country and the language, the interests, the wait while the feed is made, and the last page.",
      "The pictures are yours. A picture is an image address, or any element that fills its box. An interest has one for its tile and more for the wall. Without pictures there are blocks of colour. The photos of the demo are not installed.",
      "A picked interest puts its other pictures on the wall, beside the card first. Pass behind to show your own page there.",
      "In every text, {app}, {name} and {interests} are filled in. {interests} is the first two that were picked, in small letters.",
      "A click on a gender answer goes on by itself. With the arrow keys you walk past the other answers first, so a button to go on comes in then.",
      "A callback may be async. The screen waits for it, and shows the message when it throws or answers { error }. The answers stay. A name or own words that your server refuses gets the message under the field. When onFinish fails, there is a button to try again and a way back.",
      "Everything they answered comes back in one object, after each page and at the end. A question they skipped is null.",
      "The last page lets go of the wall: the card and the dark over it go away, then onDone is called. The wait lasts 2.8 seconds or as long as onFinish takes, whichever is longer.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. The font is Instrument Sans, and it installs with the screen. Text on the grey button is dark, so it is easy to read.",
      "On a phone the card is a sheet at the bottom with the wall above it. For someone who asked for less motion the pages change at once, the pictures stand still and the last page shows all its lines.",
    ],
    props: [
      ["interests", "MosaicInterest[]", "fifteen samples", "value, label, picture and more for each tile. more are pictures of it for the wall."],
      ["wall", "MosaicPicture[]", "[]", "What the wall shows before anything is picked. The first nine are the easiest to see. About 28 fill a large window."],
      ["onAnswer", "(answers: MosaicAnswers, step: MosaicOnboardingStep) => SaveAnswer", "", "Called after each page, before the next one comes. step is the one they just answered. Return nothing when it worked, or { error } with the message to show."],
      ["onFinish", "(answers: MosaicAnswers) => SaveAnswer", "", "Make the feed. The pictures turn until this is done."],
      ["onDone", "(answers: MosaicAnswers) => void", "", "The card is gone and the wall is free. Open the feed."],
      ["pickAtLeast", "number", "3", "How many interests they have to pick. The button counts down to it."],
      ["identities", "MosaicIdentity[]", "three samples", "value and label for each gender answer. own opens a page to answer in your own words."],
      ["countries, languages", "MosaicOption[]", "full lists", "value and label for each line of the two lists."],
      ["texts", "Partial<Record<MosaicOnboardingStep, MosaicText>>", "", "Other words for the title and the text of any page but the last. A new line in a title is kept."],
      ["closing", "string[]", "three lines", "What the last page says, one line after another."],
      ["email", "string", "", "Shown under the name, so they see which account this is."],
      ["switchHref", "string", "", "For someone who has another account. The line is there only with this."],
      ["behind", "ReactNode", "", "Your own page behind the card, instead of the wall."],
      ["defaultStep", "MosaicOnboardingStep", "\"name\"", "Where it starts: name, identify, describe, place, interests, tuning or ready."],
      ["defaultAnswers", "Partial<MosaicAnswers>", "", "What you know already, or what they answered before they left."],
      ["onStepChange", "(step: MosaicOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name in the texts."],
      ["logo", "ReactNode", "", "Your mark, at the top of the bar behind the card. 24px."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "peach-onboarding-screen",
    title: "Peach onboarding",
    category: "onboarding",
    description: "Set up a workspace in a dialog over the empty app. A coloured panel holds the answers, and its white parts turn into the ones of the next step.",
    summary: "Set up a workspace in a dialog over the app.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PeachOnboardingScreen } from "@/components/screens/peach-onboarding-screen"

async function post(url: string, body: object, problem: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: problem }
}

export function SetupPage({ email }: { email: string }) {
  const router = useRouter()

  return (
    <PeachOnboardingScreen
      appName="Acme"
      email={email}
      onName={(name) => post("/api/me", name, "Your name was not saved. Try again.")}
      onCompany={(company) => post("/api/company", company, "Your company was not saved. Try again.")}
      onGoal={(goal) => post("/api/goal", { goal }, "That did not save. Try again.")}
      onConnect={(provider) => post("/api/connect", { provider }, "That did not connect. Try again.")}
      onExtension={() => void window.open("/extension")}
      onInvite={(emails) => post("/api/invites", { emails }, "The invites were not sent. Try again.")}
      onTrial={() => post("/api/trial", {}, "The trial did not start. Try again.")}
      onSetup={(answers) => post("/api/setup", answers, "We could not finish the setup. Try again.")}
      onDone={() => router.push("/contacts")}
    />
  )
}`,
    notes: [
      "One install has all nine steps: welcome, name, company, first goal, connect email, browser extension, invites, trial and the setup itself, with their errors and waits. It starts after the account is made.",
      "Leave out onConnect, onExtension or onTrial and that step is gone, with its dot.",
      "The goal they choose carries on. Its noun ends the titles of the next steps, its group is the first list in the app picture, and its columns are the stages.",
      "onConnect can answer { email }, and the step then shows which account was connected. They can connect one of each provider.",
      "onSetup starts when the last step opens. The lines tick at their own pace and the last one waits for your answer, so a slow server shows as a wait. When it fails, the button turns into Try again and the answers are kept.",
      "The move between two steps takes 0.62 seconds. Change MOVE and EASE at the top of the file. To let a new part of yours join in, give it data-piece. Someone who asked for less motion gets the next step at once.",
      "The app picture is code, with no images. It names nobody but the person who is signing up and their company.",
      "It has a look of its own, set at the top of the file: colours for light and dark, and one colour with its shadow for each kind of step. It changes nothing outside this screen. It brings two free fonts, Instrument Sans and Inter.",
      "On a phone the panel moves under the words, and the button stays below it.",
    ],
    props: [
      ["onName", "(name: { firstName: string; lastName: string }) => SaveAnswer", "", "Save the name. Throw or answer { error } to show a message and stay."],
      ["onCompany", "(company: { company: string; companyType: string; companySize: string; seats: string }) => SaveAnswer", "", "Save the company."],
      ["onGoal", "(goal: string) => SaveAnswer", "", "Save the id of the goal."],
      ["onConnect", "(provider: Provider) => SaveAnswer", "", "Open the provider's page. Answer { email } to show which account it was. Without it there is no such step."],
      ["onExtension", "() => SaveAnswer", "", "Open the page of your browser extension. Without it there is no such step."],
      ["onInvite", "(emails: string[]) => SaveAnswer", "", "Send the invites. It only gets the rows with an address, each one once."],
      ["onTrial", "() => SaveAnswer", "", "Start the trial. Without it there is no such step."],
      ["onSetup", "(answers: PeachOnboardingAnswers) => SaveAnswer", "", "Make the workspace. The last step waits for it."],
      ["onDone", "(answers: PeachOnboardingAnswers) => void", "", "Everything they answered, when they press the last button. Go to the app."],
      ["appName", "string", "\"Plain UI\"", "The name in the titles and on the extension."],
      ["logo", "ReactNode", "a check", "Your mark, on the card of the extension in the picture."],
      ["email", "string", "\"\"", "The address the account was made with. It cannot be invited."],
      ["benefits", "string[]", "five lines", "The list under the welcome."],
      ["companyTypes, companySizes, seats", "string[]", "eight, five and five", "The choices in the three menus."],
      ["goals", "PeachOnboardingGoal[]", "six goals", "id, label, noun, group and two columns for each choice."],
      ["providers", "Provider[]", "[\"google\", \"microsoft\"]", "Which accounts can be connected, in order."],
      ["promises", "PeachOnboardingPromise[]", "four lines", "icon and text for each line about their email. Only say what is true of your app."],
      ["capturePoints", "string[]", "two lines", "Under the picture of the extension."],
      ["plan, trialDays", "string, number", "\"Team\", 14", "What the trial is for, and how long it lasts."],
      ["features", "PeachOnboardingFeature[]", "six", "icon, title and text for each thing in the plan."],
      ["signOutHref", "string", "\"/sign-out\"", "The log out link in the corner."],
      ["defaultStep", "PeachOnboardingStep", "\"welcome\"", "Where it starts: welcome, name, company, goal, connect, capture, invite, trial or ready."],
      ["defaultAnswers", "Partial<PeachOnboardingAnswers>", "", "Answers you have already, to go on from a later step."],
      ["onStepChange", "(step: PeachOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["people", "string[]", "[]", "Up to six photos of people, for the small picture of your app."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 760,
    mode: "light",
  },
  {
    name: "slides-onboarding-screen",
    title: "Slides onboarding",
    category: "onboarding",
    description: "A workspace setup for a tool that makes slides, beside a row of slides that stands in space and moves: a name in giant letters, the team, what they will make, plans with seats and a first deck.",
    summary: "Set up a slides tool beside slides that move.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { SlidesOnboardingScreen } from "@/components/screens/slides-onboarding-screen"

async function save(step: string, body: object, problem: string) {
  const response = await fetch(\`/api/setup/\${step}\`, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: problem }
}

export function SetupPage() {
  const router = useRouter()

  return (
    <SlidesOnboardingScreen
      appName="Acme"
      onWorkspace={(name) => save("workspace", { name }, "That name is taken. Try another one.")}
      onPlan={(plan) => save("plan", plan, "The plan was not saved. Try again.")}
      onSetup={(answers) => save("finish", answers, "We could not finish setting up. Try again.")}
      onDone={() => router.push("/decks")}
    />
  )
}`,
    notes: [
      "One install has all seven steps, with their errors, waits and last page. It starts where the account already exists.",
      "The slides on the right are drawn in code and stand in CSS 3D, with no images and no 3D library. They carry the name of the workspace as it is typed.",
      "The panel answers each step. The row stands by the name, the editor by the team, a pick in the third step turns the editor to a slide of that kind, and the title of the first deck is written on its cover. The row runs fast while things are set up, and the finished deck is dealt at the end.",
      "The row stops when it is out of sight. For someone who asked for less motion the slides stand still and each step only fades.",
      "Every step has a callback, and each one may be async. Throw, or answer an object with an error, and the step stays with what they typed and says why.",
      "onSetup runs by itself while the wait is shown. When it fails, the page says why and offers to try again or go back.",
      "The plans and their prices are samples. Pass your own in plans, in the smallest unit of the currency. The yearly switch is only there when a plan has a yearly price, and it works out the saving itself.",
      "onPlan gets the plan, the seats and whether they pay for a year. Skip does not call it. Take the payment in your own checkout.",
      "Only the workspace name, the role, the size, one kind and how the deck begins are asked for. Where they heard of you can stay empty.",
      "It has a look of its own, set at the top of the file: colours for light and dark, the colours of the slides, and three fonts that install with it. It changes nothing outside this screen.",
    ],
    props: [
      ["onDone", "(answers: SlidesOnboardingAnswers) => void", "", "They pressed the last button. Open the app."],
      ["onSetup", "(answers: SlidesOnboardingAnswers) => SaveAnswer", "", "Runs while the wait is shown, with every answer. The last step comes when it is done."],
      ["onWorkspace", "(name: string) => SaveAnswer", "", "Make the workspace, or say the name is taken. An error shows under the name."],
      ["onTeam", "(team: { role: string; size: string; source: string; sourceOther: string }) => SaveAnswer", "", "Save the role, the size and where they heard of you. source is other when they typed their own words, which are in sourceOther."],
      ["onKinds", "(kinds: { kinds: string[]; kindOther: string }) => SaveAnswer", "", "Save what they will make."],
      ["onPlan", "(plan: { plan: string; seats: number; yearly: boolean }) => SaveAnswer", "", "They picked a plan. Skip does not call this."],
      ["onStart", "(start: { start: string; startText: string }) => SaveAnswer", "", "How the first deck begins, and what they typed for it."],
      ["onStepChange", "(step: SlidesOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["defaultStep", "SlidesOnboardingStep", "\"workspace\"", "Where it starts: workspace, team, create, plan, start, setup or ready."],
      ["defaultAnswers", "Partial<SlidesOnboardingAnswers>", "", "What you know already, such as the name of their company."],
      ["roles", "SlidesOption[]", "fourteen samples", "value and label for each line of the first menu."],
      ["sizes", "SlidesOption[]", "six samples", "value and label for each line of the second menu."],
      ["sources", "SlidesOption[]", "seven samples", "Where they can have heard of you. Other is always added."],
      ["kinds", "SlidesKind[]", "twelve samples", "What they can make. title and layout are the slide the editor turns to: timeline, chart, statement or grid. Other is always added."],
      ["plans", "SlidesPlan[]", "four samples", "The plans, with prices in the smallest unit of the currency, for one seat a month. seats shows how many, and badge makes one stand out."],
      ["enterprise", "SlidesEnterprise | null", "a sample", "The wide card under the plans. Its button shows when it has an href. Pass null to leave it out."],
      ["currency", "string", "\"USD\"", "The currency of the prices."],
      ["starts", "SlidesStart[]", "four samples", "The ways to begin the first deck. field is what each asks for: line, text, url or nothing."],
      ["setupLines", "string[]", "three samples", "What the wait says it is doing, line by line."],
      ["tagline", "ReactNode", "a sample", "The small lines in the bottom corner, from 1024px up. Pass null to leave them out."],
      ["appName", "string", "\"Plain UI\"", "The name in the titles, and on the slides until they type one."],
      ["logo", "ReactNode", "", "Your mark, 24 by 24 at the top."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "coral-onboarding-screen",
    title: "Coral onboarding",
    category: "onboarding",
    description: "Set up a money app: why they came, the free trial, a search for their bank, a calm questionnaire with rows that turn coral, and goals with real amounts.",
    summary: "Set up a money app, from a trial to goals.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { CoralOnboardingScreen } from "@/components/screens/coral-onboarding-screen"

async function post(url: string, body: object, error: string) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error }
}

export function SetupPage() {
  const router = useRouter()

  return (
    <CoralOnboardingScreen
      appName="Acme"
      onSave={(answers) => post("/api/onboarding", answers, "Your answers were not saved. Try again.")}
      onStartTrial={(plan, key) => post("/api/trial", { plan: plan.id, key }, "The trial could not be started. Nothing was charged.")}
      onSearchBanks={async (query) => {
        const response = await fetch("/api/banks?" + new URLSearchParams({ query }))
        if (!response.ok) throw new Error("No answer")
        return response.json()
      }}
      onConnect={async (bank) => {
        /* Open the bank connector you use here, then answer with the accounts. */
        const response = await fetch("/api/banks/" + bank.id, { method: "POST" })
        if (!response.ok) return { error: "The bank did not answer. Try again in a minute." }
        return response.json()
      }}
      onAddAccount={(account) => post("/api/accounts", account, "The account was not saved. Try again.")}
      onBuild={(answers) => post("/api/overview", answers, "We could not get everything ready. Try again.")}
      onExit={(answers) => post("/api/onboarding", answers, "Your answers were not saved. Try again.").then((problem) => problem ?? router.push("/"))}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all fifteen steps, with their errors and waits. It starts where the account exists, so there is no login and no password in it.",
      "Every answer comes back in one object. onSave gets it after each step, onBuild, onExit and onDone get all of it. To let somebody go on later, keep it and pass it back as defaultAnswers with defaultStep.",
      "Amounts are whole numbers in the smallest unit of the currency, so 125000 is $1,250. The fields read an amount the way people write it in your locale, with or without the sign.",
      "It asks for no card and no bank login itself. Open your checkout in onStartTrial and your bank connector in onConnect. Connecting goes on when they close the dialog or leave the step.",
      "The banks, the marks on them and the prices are made up. Pass your own, and only show a bank's logo if you may.",
      "The goals come from the priorities that have a goal, in the order they were put in. Take one out of the priorities and its goal goes too. They can add goals of their own.",
      "\"I don't know\" saves an empty answer and notes the step in unsure, so you can tell it from no answer. The step that puts priorities in order only shows with two or more of them.",
      "Say what is true for you on the trial, plan and bank pages. The texts promise an email before the first payment and that you can only read accounts.",
      "Bright coral does not carry white text, at 2.7 to 1. Buttons, ticks and coral words are darker, 4.6 to 1 or more, as are the lines around fields and boxes. The bright coral stays on the line under the header.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. DM Sans installs with it.",
      "The order can be changed with a mouse, a finger on the handle, or the arrow keys on it. Enter goes on from a tick, a dot or a field.",
      "Each goal has an icon. Pass pictures by the id of a goal to show a photo in its place. For less motion nothing slides, rises or falls. Steps only fade.",
    ],
    props: [
      ["onConnect", "(bank: CoralBank) => Promise<CoralAccount[] | ActionError> | CoralAccount[] | ActionError", "", "Connect a bank and answer with the accounts it found, or with { error }. It can take as long as it needs. Required."],
      ["onSearchBanks", "(query: string) => Promise<CoralBank[]> | CoralBank[]", "", "Look for a bank while they type. Leave it out to look through banks."],
      ["onAddAccount", "(account: CoralAccount) => SaveAnswer", "", "Save an account they typed in. May answer the saved one, so your id is used."],
      ["onRemoveAccount", "(account: CoralAccount) => SaveAnswer", "", "Take an account away. Leave it out to hide the cross on each account."],
      ["onStartTrial", "(plan: CoralPlan, key: string) => SaveAnswer", "", "Start the trial. Open your checkout here. It runs again only when they pick another plan. Throw when nobody knows if it started: the next try has the same key."],
      ["onSave", "(answers: CoralOnboardingAnswers, step: CoralOnboardingStep) => SaveAnswer", "", "Save as they go. Called with all the answers so far when a step is done."],
      ["onBuild", "(answers: CoralOnboardingAnswers) => SaveAnswer", "", "Prepare the app. A list of what is going on shows until it answers. Leave it out to skip that wait."],
      ["onDone", "(answers: CoralOnboardingAnswers) => void", "", "The button on the last page. Go to the app."],
      ["onExit", "(answers: CoralOnboardingAnswers) => SaveAnswer", "", "Save what there is and leave. Leave it out to hide the button."],
      ["reasons", "CoralOption[]", "eight samples", "Why they came. The one with the id other asks for a few words."],
      ["countries", "CoralCountry[]", "five samples", "Where they can live. The first is picked until they change it."],
      ["plans", "CoralPlan[]", "a year and a month, samples", "id, per and amount. The first is picked. Pass none to leave out the trial and the price."],
      ["trialDays", "number", "14", "How long it is free, in days."],
      ["banks", "CoralBank[]", "six made up", "id, name, url, mark and issue. The first six show as tiles, and all of them before a search."],
      ["accountTypes", "CoralAccountType[]", "six samples", "The kinds of account to add by hand. One that is owed counts against the total."],
      ["priorities", "CoralPriority[]", "twelve samples", "What can matter to them. goal makes it one to save for, art fills a square of 40."],
      ["debts, insurance", "CoralOption[]", "samples", "The rows of those two questions. The one with the id none clears the others."],
      ["buildLines", "string[]", "four samples", "What shows while onBuild runs."],
      ["currency", "string", "\"USD\"", "The currency of every amount."],
      ["locale", "string", "\"en-US\"", "How amounts are written and read."],
      ["defaultStep", "CoralOnboardingStep", "\"reasons\"", "Where it starts: reasons, you, trial, plan, connect, hello, priorities, order, connected, debt, insurance, goals, monthly, building or done."],
      ["defaultAnswers", "Partial<CoralOnboardingAnswers>", "", "Answers from an earlier visit."],
      ["onStepChange", "(step: CoralOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top and in the texts."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["pictures", "Record<string, ReactNode>", "{}", "Your own picture for a goal, by its id. It takes the place of the icon."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "neon-onboarding-screen",
    title: "Neon onboarding",
    category: "onboarding",
    description: "The first minutes in a music app, between grainy glows that drift: a birthday, who they are, a profile with a username, genres, a plan, an invite link and the wait while it gets ready.",
    summary: "The first minutes in a music app.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { NeonOnboardingScreen } from "@/components/screens/neon-onboarding-screen"

async function post(url: string, body: BodyInit, error: string) {
  const response = await fetch(url, { method: "POST", body })
  if (!response.ok) return { error }
}

export function WelcomePage() {
  const router = useRouter()

  return (
    <NeonOnboardingScreen
      appName="Acme"
      onCheckUsername={(username) => post("/api/username", JSON.stringify({ username }), "Somebody has this one already.")}
      onSave={({ photo, ...answers }, step) => {
        const form = new FormData()
        form.set("step", step)
        form.set("answers", JSON.stringify(answers))
        if (photo) form.set("photo", photo)
        return post("/api/onboarding", form, "Your answers were not saved. Try again.")
      }}
      onSetup={(answers) => post("/api/setup", JSON.stringify({ genres: answers.genres }), "We could not get everything ready. Your answers are kept.")}
      inviteUrl={(username) => "https://acme.com/invite/" + username}
      onDone={() => router.push("/home")}
    />
  )
}`,
    notes: [
      "One install has all eight steps, with their errors and waits. It starts where the account exists, so there is no login in it.",
      "Every answer comes back in one object. onSave gets it after each step, onSetup and onDone get all of it. To let somebody go on later, pass it back as defaultAnswers with defaultStep.",
      "photo is a File and only lives in this visit, so upload it in onSave. Without one, pattern is a number. NeonPattern, from the same file, draws the same picture for the same number anywhere in your app.",
      "onCheckUsername runs when they leave the field and again before they go on. A username is 3 to 24 letters, numbers or underscores. Your server has to check that and the age again.",
      "The genres and the invite can stay as they are. The birthday, who they are, the username and the name cannot.",
      "The plans, their prices and their features are samples. Prices are in the smallest unit of the currency. The badge with the saving is worked out from them. Pass an empty list to skip that step.",
      "onSave runs with the plan they picked. For a paid one, open your checkout there and answer when it is done.",
      "The invite step is only a link, so nothing is sent for them.",
      "It has a look of its own, set at the top of the file. --glow-1 to --glow-4 are the light in the corners, --aura-1 to --aura-3 the light behind the plans, and --ember, --amber, --rose and --coral the main button. It changes nothing outside this screen. Inter Tight and Noto Serif Display install with it.",
      "The words on the button stand on a darker pool, --label, that does not move. White on it measured 4.5 to 1 or more all through the loop. Measure again if you change those colours.",
      "The glows are gradients under a still layer of grain. Only their position, angle and size move, and nothing is blurred while it moves. A button at the top pauses it all, and it rests while the screen is out of view.",
      "For less motion the light and the bars stand still, and steps only fade.",
    ],
    props: [
      ["onSave", "(answers: NeonOnboardingAnswers, step: NeonOnboardingStep) => SaveAnswer", "", "Save as they go. Called with all the answers so far when a step is done. Answer { error } or throw to show a message and stay."],
      ["onCheckUsername", "(username: string) => SaveAnswer", "", "Is this username free? Answer { error } when it is not."],
      ["onSetup", "(answers: NeonOnboardingAnswers) => SaveAnswer", "", "Get everything ready. The waiting page stays until it answers. Leave it out to skip that page."],
      ["onDone", "(answers: NeonOnboardingAnswers) => void", "", "The button on the last page. Go to the app."],
      ["roles", "NeonRole[]", "six samples", "The answers to who they are: id and label."],
      ["genres", "string[]", "26 samples", "What they can pick. They can add their own too."],
      ["plans", "NeonPlan[]", "three samples", "id, name, text, monthly, yearly, features, badge and highlight. An empty list skips the step."],
      ["currency", "string", "\"USD\"", "The currency of the prices."],
      ["minAge", "number", "13", "The youngest somebody can be, in years."],
      ["inviteUrl", "(username: string) => string", "a sample address", "Makes the link they send to a friend."],
      ["waits", "string[]", "three samples", "The lines that take turns on the waiting page."],
      ["defaultStep", "NeonOnboardingStep", "\"birthday\"", "Where it starts: birthday, role, profile, genres, plan, invite, setup or ready."],
      ["defaultAnswers", "Partial<Omit<NeonOnboardingAnswers, \"photo\">>", "", "Answers from an earlier visit, or a first idea for a username and a name."],
      ["onStepChange", "(step: NeonOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["appName", "string", "\"Plain UI\"", "The name at the top and on the last button."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["privacyHref, homeHref", "string", "\"/privacy\", \"/\"", "Where the links go."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "dark",
  },
  {
    name: "midnight-onboarding-screen",
    title: "Midnight onboarding",
    category: "onboarding",
    description: "The application a company fills in for a business account: country, legal form, the company, its address, your part in it, what it does, customers, money coming in, owners with their shares, documents and a page to check it all.",
    summary: "A company applies for a business account.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { MidnightOnboardingScreen } from "@/components/screens/midnight-onboarding-screen"

async function send(url: string, method: string, body: BodyInit, error: string, signal?: AbortSignal) {
  const response = await fetch(url, { method, body, signal })
  if (!response.ok) return { error }
}

async function find(url: string, query: string, country: string) {
  const response = await fetch(url + "?" + new URLSearchParams({ query, country }))
  if (!response.ok) return { error: "The search did not answer. Try again." }
  return response.json()
}

export function ApplicationPage({ user }: { user: { name: string; email: string } }) {
  const router = useRouter()

  return (
    <MidnightOnboardingScreen
      appName="Acme"
      person={user}
      onSave={(step, application) => send("/api/application", "PUT", JSON.stringify({ step, application }), "Your answer was not saved. Try again.")}
      onSearchCompany={(query, country) => find("/api/companies", query, country)}
      onSearchAddress={(query, country) => find("/api/addresses", query, country)}
      onUpload={({ document, file, signal }) => {
        const form = new FormData()
        form.set("document", document)
        form.set("file", file)
        return send("/api/files", "POST", form, "This file was not uploaded.", signal)
      }}
      onRemoveFile={(document, file) => send("/api/files/" + file.id, "DELETE", document, "The file could not be removed.")}
      onSubmit={(application) => send("/api/application", "POST", JSON.stringify(application), "The application was not sent. Your answers are kept.")}
      onDone={() => router.push("/overview")}
    />
  )
}`,
    notes: [
      "One install has all twelve steps, the page to upload a file and the page after sending, with their errors and waits. It starts where the account exists, so there is no login in it.",
      "Going back never loses an answer. Any row on the review opens its step, and the button there goes back to the review.",
      "onSave runs after each step with everything answered so far. To let somebody finish another day, keep it and pass it back as defaultApplication with defaultStep. Files that are already with you come back in documents.",
      "One function in the file, problemsOf, knows what each answer needs. The button, the messages and the marks on the review all ask it. Your server has to check everything again.",
      "Owners can't add up to more than 100 percent. Less is fine, as small shareholders are not listed. Somebody who runs and owns the company alone is filled in from person.",
      "Without onSearchCompany or onSearchAddress they type into the fields. Without onUpload there is no documents step, and the count says 11.",
      "Files can be PDF, JPG or PNG up to maxFileSize. An upload goes on while they do other steps. Stop your request when signal is aborted, and call onProgress with a part from 0 to 1 if you can measure it.",
      "The countries, legal forms, industries, amounts and documents are samples. Pass what your own rules ask for. The amounts are in the currency of the country, and it asks again when the country changes.",
      "The flags of the 43 countries are drawn in the file, so they look the same on Windows. A country of yours takes its own in flag, on a square of 24. Without one it shows its code in the circle.",
      "An upload that is still running holds the application back with a message, and it is stopped when the screen goes away.",
      "It has a look of its own, set at the top of the file, light and dark. It changes nothing outside this screen. Inter installs with it.",
      "For less motion the light stands still and steps only fade.",
    ],
    props: [
      ["onSave", "(step: MidnightOnboardingStep, application: MidnightApplication) => SaveAnswer", "", "Save as they go. Called when a step is done, with all the answers so far. Answer { error } or throw to stay on the step with a message."],
      ["onSubmit", "(application: MidnightApplication) => SaveAnswer", "", "Send the application from the review. The last page comes when it answers."],
      ["onDone", "(application: MidnightApplication) => void", "", "The button on the last page. Go to the app."],
      ["onSearchCompany", "(query: string, country: string) => Promise<MidnightCompanyResult[] | ActionError>", "", "Look a company up in the register. What a result knows is filled in, its address too. Leave it out to show the fields only."],
      ["onSearchAddress", "(query: string, country: string) => Promise<MidnightAddress[] | ActionError>", "", "Look an address up while they type. Leave it out to show the fields only."],
      ["onUpload", "(upload: MidnightUpload) => Promise<{ id?: string } | void | ActionError>", "", "Upload one file. It gets document, file, onProgress and signal. Answer an id to use yours. Leave it out to skip the documents."],
      ["onRemoveFile", "(document: string, file: MidnightFile) => SaveAnswer", "", "Remove a file that was uploaded. It comes back with a message when this fails."],
      ["onStepChange", "(step: MidnightOnboardingStep) => void", "", "Called with each new step, to keep the address in step or to count them."],
      HISTORY,
      ["person", "{ name: string; email?: string }", "", "Who is signed in. The name is filled in when they own the company, and the last page says where you will write."],
      ["defaultStep", "MidnightOnboardingStep", "\"country\"", "Where it starts: country, type, company, address, role, activity, industry, customers, volume, owners, documents, upload, review or submitted."],
      ["defaultApplication", "Partial<MidnightApplication>", "", "Answers from an earlier visit, or a country you can guess."],
      ["countries", "MidnightCountry[]", "43 samples", "code, name and currency. noPostcode for a country that has none, and flag for a drawing of your own."],
      ["types", "string[]", "ten samples", "The legal forms in the list. They can write another one."],
      ["industries", "MidnightIndustry[]", "15 samples", "value, label and words. A word that is in the description makes the industry a suggestion, four at most."],
      ["customers", "MidnightChoice[]", "five samples", "Who the business sells to. They can pick more than one."],
      ["volumes", "{ from: number; to?: number }[]", "five samples", "Money a month in whole units. They are scaled for currencies with a small unit, such as the yen."],
      ["documents", "MidnightDocument[]", "three samples", "id, title, text and a link to an example. when(application) leaves one out, as the letter is for people who own nothing."],
      ["minText", "number", "60", "The fewest characters that say what the business does."],
      ["minShare", "number", "25", "The smallest share worth listing, in percent."],
      ["maxFileSize", "number", "10", "The largest file, in MB."],
      ["appName", "string", "\"Plain UI\"", "The name in the texts."],
      ["logo", "ReactNode", "the first letter of the name", "Your mark, as the seal on the form on the last page."],
      ["homeHref", "string", "\"/\"", "Where the arrow on the first step goes."],
      ["invitedHref", "string", "", "For somebody a company invited. Leave it out to hide the link."],
      ["termsHref, privacyHref", "string", "\"/terms\", \"/privacy\"", "The links above the first button."],
      ["languages, language, onLanguageChange", "{ value: string; label: string }[], string, (language: string) => void", "", "The language menu on the first step. Leave languages out to hide it."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "dark",
  },
  {
    name: "thread-issue-screen",
    title: "Thread issue",
    category: "workspace",
    description: "The issues of a project: one issue with comments and events on a timeline, settings with pickers beside it, a markdown composer with a preview, sub-issues, a list you filter by typing, and a page for a new one.",
    summary: "Issues with comments and events on a timeline.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { ThreadIssueScreen, type ThreadIssue, type ThreadLabel, type ThreadPerson } from "@/components/screens/thread-issue-screen"

async function send(method: string, url: string, body?: object) {
  const response = await fetch(url, { method, body: body && JSON.stringify(body) })
  if (!response.ok) return { error: "The server did not save it." }
}

type Props = { issues: ThreadIssue[]; me: ThreadPerson; people: ThreadPerson[]; labels: ThreadLabel[]; open?: string }

export function IssuesPage({ issues, me, people, labels, open }: Props) {
  const router = useRouter()

  return (
    <ThreadIssueScreen
      issues={issues}
      me={me}
      people={people}
      labels={labels}
      owner="acme"
      repo="website"
      defaultView={open ? "issue" : "list"}
      defaultIssue={open}
      onNavigate={(href) => router.push(href)}
      onCreateIssue={(issue) => send("POST", "/api/issues", issue)}
      onUpdateIssue={(id, changes, events) => send("PATCH", \`/api/issues/\${id}\`, { changes, events })}
      onDeleteIssue={(id) => send("DELETE", \`/api/issues/\${id}\`)}
      onCreateComment={(issue, comment) => send("POST", \`/api/issues/\${issue}/comments\`, comment)}
      onUpdateComment={(issue, comment, changes) => send("PATCH", \`/api/issues/\${issue}/comments/\${comment}\`, changes)}
      onDeleteComment={(issue, comment) => send("DELETE", \`/api/issues/\${issue}/comments/\${comment}\`)}
      onReact={(issue, comment, reaction, on) => send(on ? "PUT" : "DELETE", \`/api/issues/\${issue}/reactions\`, { comment, reaction })}
    />
  )
}`,
    notes: [
      "One install has the issue, the list and the page for a new issue. defaultView and defaultIssue open it on any of them, and onViewChange says when the person moves, so you can keep the address in step.",
      "Pass issues and the screen keeps the list. Pass items instead when your app keeps it. Every change shows at once. If your callback throws or answers { error }, the screen puts the old value back and shows the message.",
      "onUpdateIssue gets the lines for the timeline as its third value, such as who added which label. Save them with the change, or the line is gone after a reload.",
      "Answer { id } from onCreateIssue or onCreateComment, and the id of your server takes the place of the one made in the browser.",
      "The text is markdown. A small renderer in the file draws headings, lists, task lists, tables, code, quotes, notes, links, pictures, @people and #numbers as React elements. It never writes HTML from a string, so tags in a comment show as text. Links with any other address than http, https, mailto, tel, / or # stay plain text.",
      "Labels and types take any color of six digits. The screen works out text that can be read on it, in light and dark.",
      "The query of the list knows is, state, author, assignee, label, milestone, project, type, mentions, no and sort. A minus before a word leaves it out. All of it runs in the browser on the issues you pass.",
      "Without onUpload nobody can add a file. The other controls also go away when nothing would save them, so a page for reading needs no other version.",
      "Single keys work while no field has the focus: C, L, A, M, P, T, E, R and U, and J, K and X in the list. The question mark shows them all.",
      "It has a look of its own, set at the top of the file, for light and dark. It changes nothing outside this screen. The font is the one of the device.",
      "The page scrolls with the window. Put the screen on a page of its own, without another header above it.",
    ],
    props: [
      ["issues", "ThreadIssue[]", "[]", "The list to start with, when the screen keeps it."],
      ["items", "ThreadIssue[]", "", "Your list, when your app keeps it. Use it with onChange."],
      ["onChange", "(issues: ThreadIssue[]) => void", "", "The whole list after each change."],
      ["me", "ThreadPerson", "", "The person signed in. Without it nobody can comment or react."],
      ["people", "ThreadPerson[]", "[]", "id, login and name, and if you like a color, an avatar and a role such as Maintainer."],
      ["labels", "ThreadLabel[]", "[]", "id, name, color and description."],
      ["milestones", "ThreadMilestone[]", "[]", "id, title, a due day and the progress from 0 to 100."],
      ["types", "ThreadType[]", "[]", "id, name, color and description, such as Bug."],
      ["projects", "ThreadProject[]", "[]", "id, title and statuses."],
      ["pulls", "ThreadPull[]", "[]", "The pull requests an issue can be linked to."],
      ["savedReplies", "ThreadReply[]", "[]", "Texts behind the last button of the toolbar."],
      ["template", "string", "\"\"", "Fills in the text of a new issue."],
      ["owner, repo", "string", "\"\", \"Project\"", "The name at the top."],
      ["private", "boolean", "false", "Draws a lock before the name."],
      ["repos", "ThreadLink[]", "[]", "The other projects, behind the arrow beside the name."],
      ["tabs", "ThreadLink[]", "[]", "The tabs under the name. The one with href issues is this screen. The ones that do not fit go behind More."],
      ["shortcuts", "ThreadLink[]", "[]", "The square buttons at the top."],
      ["links, accountLinks", "ThreadLink[]", "[]", "The menu behind the first button, and the one behind the picture of the person signed in."],
      ["appName, logo, homeHref", "string, ReactNode, string", "\"Plain UI\", none, \"/\"", "The mark at the top and where it goes."],
      ["loading", "boolean", "false", "Shows the shape of the page."],
      ["error, onRetry", "string, () => void", "", "Why the issues did not load, and what Try again does."],
      ["defaultView", "\"issue\" | \"list\" | \"new\"", "\"issue\"", "Where it starts. Without defaultIssue it starts on the list."],
      ["defaultIssue", "string", "", "The id of the issue to open."],
      ["defaultQuery", "string", "\"state:open\"", "The query of the list."],
      ["defaultDraft", "string", "", "A comment that was typed and not sent, for the issue that opens first."],
      ["defaultPanel", "ThreadIssuePanel", "", "Opens a panel at the start: labels, assignees, close, edit, preview, sub-issue, search, keys or selected."],
      ["now", "string", "the clock of the device", "The time it is, as an ISO time."],
      ["issueHref", "(number: number) => string", "/issues/ and the number", "The address of an issue, for links and Copy link."],
      ["onNavigate", "(href: string) => void", "", "Called for links that leave the screen."],
      ["onViewChange", "(view: ThreadIssueView, issue?: string) => void", "", "Called when the screen shows another page."],
      ["onCreateIssue", "(issue: ThreadIssue) => SaveAnswer | { id }", "", "Save a new issue. It may answer the saved one."],
      ["onUpdateIssue", "(id: string, changes: ThreadIssueChanges, events: ThreadEvent[]) => SaveAnswer", "", "Save what changed, and the lines it adds to the timeline. A value that was taken away is null."],
      ["onDeleteIssue", "(id: string) => SaveAnswer", "", "Delete an issue. The screen has asked first."],
      ["onCreateComment", "(issue: string, comment: ThreadComment) => SaveAnswer | { id }", "", "Save a new comment."],
      ["onUpdateComment", "(issue: string, comment: string, changes: Partial<ThreadComment>) => SaveAnswer", "", "Save a comment that was edited, hidden or shown again. A value that was taken away is null."],
      ["onDeleteComment", "(issue: string, comment: string) => SaveAnswer", "", "Delete a comment. The screen has asked first."],
      ["onReact", "(issue: string, comment: string | null, reaction: ThreadReaction, on: boolean) => SaveAnswer", "", "Add or take back a reaction. comment is null for the text at the top."],
      ["onUpload", "(file: File) => Promise<string>", "", "Save a file and answer its address. Without it no files can be added."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "wallpaper-board-screen",
    title: "Wallpaper board",
    category: "workspace",
    description: "A board over a full wallpaper: lists of cards you drag, colour labels, covers and dates, a card window with checklists and comments, a table, an inbox and a plan of the day.",
    summary: "Lists of cards you drag over a full wallpaper.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { WallpaperBoardScreen, type BoardLabel, type BoardList, type BoardPerson, type WallpaperBoard, type WallpaperCard } from "@/components/screens/wallpaper-board-screen"

async function send(url: string, method: string, body: object = {}) {
  const response = await fetch(url, { method, body: JSON.stringify(body) })
  if (!response.ok) return { error: "The server did not answer." }
  return response.json()
}

type Data = { board: WallpaperBoard; boards: WallpaperBoard[]; lists: BoardList[]; cards: WallpaperCard[]; labels: BoardLabel[]; people: BoardPerson[]; me: string }

export function BoardPage({ board, boards, lists, cards, labels, people, me }: Data) {
  const router = useRouter()

  return (
    <WallpaperBoardScreen
      appName="Acme"
      board={board}
      boards={boards}
      defaultLists={lists}
      defaultCards={cards}
      defaultLabels={labels}
      people={people}
      me={me}
      onCardCreate={(card, before) => send("/api/cards", "POST", { card, before })}
      onCardUpdate={(id, values) => send(\`/api/cards/\${id}\`, "PATCH", values)}
      onCardMove={(id, place) => send(\`/api/cards/\${id}/place\`, "PUT", place)}
      onCardDelete={(id) => send(\`/api/cards/\${id}\`, "DELETE")}
      onListCreate={(list, before) => send("/api/lists", "POST", { list, before })}
      onListUpdate={(id, values) => send(\`/api/lists/\${id}\`, "PATCH", values)}
      onListMove={(id, before) => send(\`/api/lists/\${id}/place\`, "PUT", { before })}
      onBoardUpdate={(values) => send(\`/api/boards/\${board.id}\`, "PATCH", values)}
      onBoardOpen={(id) => router.push(\`/boards/\${id}\`)}
      onNavigate={(href) => router.push(href)}
    />
  )
}`,
    notes: [
      "One install has the board, the table, the inbox, the plan of the day, the card window, quick edit, the filter, the menus and the board window. They all read the same cards, so a step you tick in the window counts on the card behind it.",
      "Drag a card or a list with the mouse, or hold it for a moment with a finger. The board scrolls by itself near an edge, and Escape puts it back. Without a mouse, Shift and an arrow moves the card that has the focus.",
      "Every change shows at once and is saved after. If your callback throws or answers { error }, the change goes back and a toast says why. Answer the saved card from onCardCreate, and its id replaces the temporary one.",
      "A control whose callback is missing is not drawn. Without onCardMove no card can be dragged, and with no callbacks at all the board is one to read.",
      "It comes with four gradients. Pass your own in wallpapers: background takes any CSS background, so a photo works too. Set tone to light when dark words read better on it.",
      "The inbox is a list with the id inbox. Give a card that listId and only the inbox shows it. Filter those cards to the person who is signed in on your server.",
      "Days are strings such as 2026-12-14, and times such as 2026-12-18T17:00, in the time of the reader. Change them to your own time zone where you save them.",
      "description takes headings, lists, bold, italic, code and links, written as plain text. The screen builds the elements itself and never puts your HTML on the page. A link opens only when it starts with http, https, mailto, tel, / or #.",
      "Press ? for all the keys. They work on the card under the pointer or the one with the focus, and they are off while you type. Undo with Z covers cards and lists until the page reloads.",
      "It has a look of its own, set at the top of the file: colours for light and dark, corners and shadows. The font is Inter from its own package. Nothing outside this screen changes.",
      "The board draws every card it gets. For thousands, archive the old ones or send fewer.",
    ],
    props: [
      ["board", "WallpaperBoard", "", "The open board: id, title, wallpaper, starred, visibility, team and recent. A new id starts the screen again."],
      ["defaultLists", "BoardList[]", "[]", "id, title, color, folded and archived for each list, in order."],
      ["defaultCards", "WallpaperCard[]", "[]", "Every card, in order. listId says which list it is in, and inbox is the inbox. It can hold a description, labelIds, memberIds, start, due, done, a cover, checklists, links, notes and a plan."],
      ["defaultLabels", "BoardLabel[]", "[]", "id, name and one of ten colours for each label."],
      ["boards", "WallpaperBoard[]", "[]", "Every board, for the board window and the search."],
      ["people", "BoardPerson[]", "[]", "id, name, handle and color for everybody on the board."],
      ["me", "string", "", "The id of the person who is signed in. Without it nobody can comment or join a card."],
      ["events", "PlannerEvent[]", "[]", "What is in their calendar. My day shows it and changes nothing about it."],
      ["wallpapers", "Wallpaper[]", "four gradients", "id, name, background and tone for each."],
      ["covers", "{ id: string; name: string; background: string }[]", "[]", "Pictures the cover menu offers beside the colours."],
      ["now", "string", "the clock", "The local time, such as 2026-12-16T10:30. It decides what is late."],
      ["onCardCreate", "(card: WallpaperCard, before: string | null) => Created<WallpaperCard>", "", "Save a new card. before is the card it goes above, or null for the end. Answer the saved card."],
      ["onCardUpdate", "(id: string, values: Partial<WallpaperCard>) => SaveAnswer", "", "Save the values that changed: the title, labels, dates, checklists, comments, done or archived. A value that was taken away is null."],
      ["onCardMove", "(id: string, place: CardPlace) => SaveAnswer", "", "Save the new place: listId, and the card it is above."],
      ["onCardDelete", "(id: string) => SaveAnswer", "", "Delete an archived card for good."],
      ["onListCreate", "(list: BoardList, before: string | null) => Created<BoardList>", "", "Save a new list. Answer the saved list."],
      ["onListUpdate", "(id: string, values: Partial<BoardList>) => SaveAnswer", "", "Save the title, the colour, folded or archived. A value that was taken away is null."],
      ["onListMove", "(id: string, before: string | null) => SaveAnswer", "", "Save the new place of a list."],
      ["onLabelCreate", "(label: BoardLabel) => Created<BoardLabel>", "", "Save a new label. Answer the saved label."],
      ["onLabelUpdate", "(id: string, values: Partial<BoardLabel>) => SaveAnswer", "", "Save the name or the colour of a label."],
      ["onLabelDelete", "(id: string) => SaveAnswer", "", "Delete a label. It goes from every card."],
      ["onCardsChange", "(cards: WallpaperCard[]) => void", "", "Every card, once a change is saved. On its own it turns on every change to cards, for an app that saves the whole board."],
      ["onListsChange", "(lists: BoardList[]) => void", "", "The same for lists."],
      ["onLabelsChange", "(labels: BoardLabel[]) => void", "", "The same for labels."],
      ["onBoardUpdate", "(values: Partial<WallpaperBoard>) => SaveAnswer", "", "Save the title, the wallpaper, the star or who can see it."],
      ["onBoardOpen", "(id: string) => void", "", "Another board was picked. Load it and pass its data."],
      ["onBoardCreate", "(board: { title: string; wallpaper: string }) => SaveAnswer", "", "Make a board. Without it there is no Create a board."],
      ["onInvite", "(email: string) => SaveAnswer", "", "Send an invitation. Without it there is no Share button."],
      ["onNotifications", "() => void", "", "Shows the bell, and runs when it is pressed."],
      ["unread", "boolean", "false", "Puts a dot on the bell."],
      ["onViewChange", "(view: WallpaperBoardView) => void", "", "Called with board or table, to keep the address in step."],
      ["onNavigate", "(href: string) => void", "", "Go to a page with your router, in place of a full page load."],
      ["homeHref", "string", "", "Where the grid button at the top goes."],
      ["helpHref", "string", "", "Where the question mark goes."],
      ["accountHref", "string", "", "Where your picture at the top goes."],
      ["loading", "boolean", "false", "Shows grey lists while the board loads."],
      ["error", "string", "", "Why the board did not open. It takes the place of the lists."],
      ["onRetry", "() => void", "", "Shows Try again under the error."],
      ["defaultView", "\"board\" | \"table\"", "\"board\"", "Where it starts."],
      ["defaultPanes", "(\"inbox\" | \"planner\" | \"board\")[]", "[\"board\"]", "Which panes are open at the start. A phone shows one at a time."],
      ["defaultOpenId", "string | null", "null", "The card that is open at the start, from the address."],
      ["defaultNames", "boolean", "false", "Start with the names on the labels."],
      ["defaultFilter", "Partial<BoardFilter>", "", "Start with a filter: words, members, status, due and labels."],
      ["defaultShow", "WallpaperBoardShow", "", "What is open at the start: filter, menu, wallpapers, boards, create, share, list, compose, quick or keys."],
      ["appName", "string", "\"Plain UI\"", "The name at the top."],
      ["logo", "ReactNode", "", "Your mark, before the name."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "pastel-calendar-screen",
    title: "Pastel calendar",
    category: "workspace",
    description: "A week of soft blocks with your todos beside it: drag to make, move and resize events, drop a todo on an hour, and write \"lunch fri 1pm\" in plain words.",
    summary: "A week of soft blocks, with your todos beside it.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { PastelCalendarScreen, type PastelCalendar, type PastelEvent, type PastelList, type PastelTodo } from "@/components/screens/pastel-calendar-screen"

async function save(method: string, url: string, body?: object) {
  const response = await fetch(url, { method, body: JSON.stringify(body) })
  if (!response.ok) return { error: "Nothing was changed. Try again." }
}

export function CalendarPage({ me, zone, events, todos, lists, calendars }: { me: { id: string; name: string; email: string }; zone: string; events: PastelEvent[]; todos: PastelTodo[]; lists: PastelList[]; calendars: PastelCalendar[] }) {
  const router = useRouter()

  return (
    <PastelCalendarScreen
      appName="Acme"
      me={me}
      events={events}
      todos={todos}
      lists={lists}
      calendars={calendars}
      zone={zone}
      onCreateEvent={(event) => save("POST", "/api/events", event)}
      onUpdateEvent={(id, changes) => save("PATCH", \`/api/events/\${id}\`, changes)}
      onDeleteEvent={(id) => save("DELETE", \`/api/events/\${id}\`)}
      onCreateTodo={(todo) => save("POST", "/api/todos", todo)}
      onUpdateTodo={(id, changes) => save("PATCH", \`/api/todos/\${id}\`, changes)}
      onDeleteTodo={(id) => save("DELETE", \`/api/todos/\${id}\`)}
      onUpdateCalendar={(id, changes) => save("PATCH", \`/api/calendars/\${id}\`, changes)}
      onNavigate={(href) => router.push(href)}
    />
  )
}`,
    notes: [
      "Drag over empty hours to make an event, drag a block to move it, and pull its top or bottom edge to change its length. It snaps to 15 minutes and Escape lets go. On a phone, hold for a quarter of a second first, so a swipe still scrolls.",
      "Drag a todo onto an hour or a whole day and it is planned there. Drag it back to the column and it has no time again. A todo with a time is on the calendar with a small box.",
      "The bar at the bottom reads plain words: \"lunch with Ana fri 1pm at the harbour\", \"gym tomorrow 7-8am\", \"offsite dec 18 to 20\". It shows what it read as chips and draws the event on the week before you press Enter. It runs in the browser and calls no server. It knows English only.",
      "Every change shows at once and is saved after. When a callback throws or answers { error }, the block goes back and a message says why. Cmd Z takes back moves, edits and deletes.",
      "Times are what the clock says, such as \"2026-12-16T10:30\", in the zone you name in zone. Nothing is converted, so send times that are already in that zone.",
      "An event with repeat is one item. Moving one of its days adds that day to skip and makes a new event for it, and the message has a button to change all of them instead.",
      "Blocks that start close together share the width. One that starts later lies on the one under it, and the words of the lower one go around it. When two calendars have the same event, pass the others in also and their colours peek out behind it.",
      "answer \"declined\" strikes a block through, \"maybe\" makes it striped, and \"waiting\" gives it a mark. A calendar with readOnly can be opened and not changed.",
      "Share lists the free hours of the next five working days and copies them as text. It makes no booking page.",
      "Leave a callback out and its control is not drawn. onEventsChange and onTodosChange are enough on their own when you keep the whole list yourself.",
      "It has a look of its own, set at the top of the file: colours for light and dark, the 11 colours an event can have, and Inter. It changes nothing outside this screen.",
      "Press ? for all the keys. They wait while you type in a field.",
    ],
    props: [
      ["events", "PastelEvent[]", "[]", "id, title, start, end and calendar. Also tone, also, note, where, call, guests, answer, done, free, private, remind, repeat and skip."],
      ["todos", "PastelTodo[]", "[]", "id and title. Also note, list, start, minutes, due, done and steps."],
      ["lists", "PastelList[]", "[]", "id, name and tone. A todo without a list is in the inbox."],
      ["calendars", "PastelCalendar[]", "[]", "id, name and tone. Also group, hidden and readOnly."],
      ["people", "PastelPerson[]", "[]", "Who can be invited, and who the plain words know by name."],
      ["me", "PastelPerson", "", "Shows your menu at the bottom of the rail."],
      ["appName", "string", "\"Calendar\"", "In the heading of the page, and the first letter of it when there is no logo."],
      ["logo", "ReactNode", "", "24px, at the top of the rail."],
      ["zone", "string", "", "The name of the time zone the times are in."],
      ["zones", "PastelZone[]", "[]", "Other zones, with the minutes they are ahead. One can be shown beside the hours."],
      ["now", "string", "the browser's clock", "What the clock says, such as 2026-12-15T10:00."],
      ["defaultDate", "string", "today", "The day it opens on, an ISO date."],
      ["defaultMode", "\"week\" | \"day\" | \"month\" | \"agenda\"", "\"week\"", "What shows first. A week is three days on a phone."],
      ["defaultHour", "number", "8", "The hour at the top when it opens."],
      ["defaultMinutes", "number", "60", "How long a new event is."],
      ["defaultOpen", "string", "", "The id of an event that starts open."],
      ["defaultList", "string", "\"all\"", "The list that starts open: all, inbox, today or an id."],
      ["defaultSelected", "string[]", "[]", "Ids of todos that start chosen."],
      ["defaultTodo", "string", "", "The id of a todo that starts open."],
      ["defaultWindow", "PastelWindow", "", "What starts open: calendars, display, view, search, shortcuts, free-times or schedule."],
      ["defaultWords", "string", "", "What is in the bar at the bottom at the start."],
      ["weekStart", "0 | 1", "0", "0 for Sunday, 1 for Monday."],
      ["cardPlace", "\"beside\" | \"corner\"", "\"beside\"", "Where the card of an event opens: beside its block, or in the bottom corner."],
      ["pages", "PastelPage[]", "[]", "label, href and icon for each page of your app in the rail."],
      ["currentHref", "string", "", "Which of the pages this is."],
      ["settingsHref", "string", "", "Adds Settings to your menu."],
      ["onCreateEvent", "(event: PastelEvent) => Created<PastelEvent>", "", "Save a new event. Answer the saved one, or its id, to use the id of your server."],
      ["onUpdateEvent", "(id: string, changes: Partial<PastelEvent>) => SaveAnswer", "", "Only what changed. A value that was taken away is null."],
      ["onDeleteEvent", "(id: string) => SaveAnswer", "", "Delete an event. The message has an undo, which creates it again."],
      ["onEventsChange", "(events: PastelEvent[]) => void", "", "Every event, once a change is saved."],
      ["onCreateTodo", "(todo: PastelTodo) => Created<PastelTodo>", "", "Save a new todo."],
      ["onUpdateTodo", "(id: string, changes: Partial<PastelTodo>) => SaveAnswer", "", "Done, planned, renamed or moved to another list. A value that was taken away is null."],
      ["onDeleteTodo", "(id: string) => SaveAnswer", "", "Delete a todo."],
      ["onTodosChange", "(todos: PastelTodo[]) => void", "", "Every todo, once a change is saved."],
      ["onUpdateCalendar", "(id: string, changes: Partial<PastelCalendar>) => SaveAnswer", "", "Hidden or shown. Without it the menu still hides calendars until the page is loaded again."],
      ["onCreateList", "(list: PastelList) => Created<PastelList>", "", "Save a new list. Without it there is no button for one."],
      ["onMeet", "() => void", "", "Start a call now. Without it there is no Meet button."],
      ["onSignOut", "() => void", "", "Adds Sign out to your menu."],
      ["onNavigate", "(href: string) => void", "", "Follow a link with your router. Without it links load the page."],
      ["onModeChange, onDateChange", "(mode: PastelMode) => void, (day: string) => void", "", "Called when they look at something else, to keep the address in step."],
      ["loading", "boolean", "false", "Shows grey blocks and rows."],
      ["error, onRetry", "string, () => void", "", "Why the calendar did not load, and the button that tries again."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "record-crm-screen",
    title: "Record CRM",
    category: "workspace",
    description: "The records of a sales team: a table of companies you edit cell by cell, tinted columns, coloured tags, sorts, filters and saved views, a page for each company, a board of deals, tasks, notes, emails and quick actions.",
    summary: "Companies, deals and tasks of a sales team.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { RecordCrmScreen, type CrmMember, type CrmRecord, type CrmView } from "@/components/screens/record-crm-screen"

async function save(method: string, url: string, body?: object) {
  const response = await fetch(url, { method, body: body && JSON.stringify(body) })
  if (!response.ok) return { error: "Check your connection." }
}

export function CrmPage({ companies, people, deals, views, members, me }: { companies: CrmRecord[]; people: CrmRecord[]; deals: CrmRecord[]; views: CrmView[]; members: CrmMember[]; me: CrmMember }) {
  const router = useRouter()

  return (
    <RecordCrmScreen
      appName="Acme"
      companies={companies}
      people={people}
      deals={deals}
      views={views}
      members={members}
      me={me}
      onCreate={(object, record) => save("POST", \`/api/\${object}\`, record)}
      onUpdate={(object, ids, change) => save("PATCH", \`/api/\${object}\`, { ids, change })}
      onDelete={(object, ids) => save("DELETE", \`/api/\${object}\`, { ids })}
      onViewSave={(view) => save("PUT", \`/api/views/\${view.id}\`, view)}
      onEmailSend={(email) => save("POST", "/api/emails", email)}
      onNoteSave={(note) => save("PUT", \`/api/notes/\${note.id}\`, note)}
      onTaskSave={(task) => save("PUT", \`/api/tasks/\${task.id}\`, task)}
      onNavigate={router.push}
    />
  )
}`,
    notes: [
      "One install has the table, the record page, the board, tasks, notes, emails and quick actions. All of them read the same records, so a change in a cell also shows on the page of that company.",
      "A record is an id, a name, createdAt and values, by the id of a field. Pass your own list of fields for each kind. CRM_FIELDS is the one it starts with, and it is exported so you can add to it.",
      "A field with source lookup gets the violet tint and a star in its header. When somebody changes the value by hand, that cell loses the tint and the record lists the field in byHand. A field with source mail stays tinted, and nobody can edit it if you set readOnly.",
      "Every change shows at once. If your callback throws or answers { error }, the old value comes back and a toast says why. Command and Z takes back the last change.",
      "Sorts, filters, widths and hidden columns are a draft of the view until somebody presses Save. Then onViewSave gets the whole view. Without onViewSave the draft lasts until the page is loaded again.",
      "The table sorts and filters the records you passed, in the browser. It draws every row, so load a very long list in parts.",
      "A control with no callback is not drawn. Leave onUpdate out and every cell is read only. Leave onEmailSend out and there is no compose window.",
      "In a cell, letters replace the value, Enter opens it and Tab keeps it and moves on. In a header, Option with an arrow moves the column and Shift with an arrow changes its width. The ? key lists them all.",
      "Emails and activity are lists you pass. This screen does not connect to a mailbox. onEmailSend gets the message, and your server sends it.",
      "The font is Inter, loaded by the screen's own file. The colours are set at the top of the file for light and dark, and nothing outside the screen changes.",
    ],
    props: [
      ["companies, people, deals", "CrmRecord[]", "[]", "id, name, createdAt and values by the id of a field, with byHand, star and order. A person or a deal points at its company by id."],
      ["fields", "Partial<Record<CrmObject, CrmField[]>>", "CRM_FIELDS", "The fields of each kind: id, name and type, with options, ordered, width, format, source, readOnly and icon."],
      ["marks", "Record<string, ReactNode>", "{}", "A logo for a company, by its id. Without one it gets its first letter."],
      ["members, me", "CrmMember[], CrmMember", "[], the first member", "The people who work here, and which of them is signed in: id and name, with email and color."],
      ["views", "CrmView[]", "one for each kind", "Saved views: name, object, layout (table or board), columns, sorts, filters, width and folded."],
      ["emails, notes, tasks, comments, events", "CrmEmail[], CrmNote[], CrmTask[], CrmComment[], CrmEvent[]", "[]", "What belongs to a record, by its id. A task can stand alone. Events are the lines of the activity."],
      ["onCreate", "(object: CrmObject, record: CrmRecord) => Created<CrmRecord>", "", "Save a new record. Answer the saved one and its id is used."],
      ["onUpdate", "(object: CrmObject, ids: string[], change: CrmChange) => Answer", "", "A change to one record or to many. change has only what is different."],
      ["onDelete, onRestore", "(object: CrmObject, ids: string[]) => Answer, (object: CrmObject, records: CrmRecord[]) => Restored<CrmRecord>", "", "Delete records, and put them back after Undo. Without onRestore there is no Undo for it."],
      ["onViewSave, onViewDelete", "(view: CrmView) => Created<CrmView>, (id: string) => Answer", "", "Save a view that is new, changed or renamed, and delete one."],
      ["onEmailSend", "(email: CrmEmail) => Created<CrmEmail>", "", "Send an email. If it fails, the window opens again with what was written."],
      ["onNoteSave, onNoteDelete", "(note: CrmNote) => Created<CrmNote>, (id: string) => Answer", "", "Save a note that is new or changed, and delete one."],
      ["onTaskSave, onTaskDelete", "(task: CrmTask) => Created<CrmTask>, (id: string) => Answer", "", "Save a task that is new, changed or done, and delete one."],
      ["onCommentAdd", "(comment: CrmComment) => Created<CrmComment>", "", "Add a comment to a record."],
      ["onImport", "(object: CrmObject) => void", "", "Open your own import. Without it there is no Import."],
      ["links", "CrmLink[]", "[]", "More pages of your app in the sidebar: label and href, with icon and count."],
      ["onNavigate", "(href: string) => void", "", "Gets the address of a link to your own pages, for your router."],
      ["defaultPlace", "CrmPlace", "the companies", "Where it opens: page, with view, record and tab."],
      ["defaultPanel", "CrmPanel", "", "A window or a menu that starts open: create, command, compose, views, column, filter or keys."],
      ["defaultSelected", "string[]", "[]", "The rows that start selected."],
      ["onPlaceChange", "(place: CrmPlace) => void", "", "Where they are now, to keep in the address."],
      ["currency", "string", "\"USD\"", "The currency of every money field."],
      ["now", "string", "the real time", "ISO. The time for Today and 2 hours ago."],
      ["appName, logo, footer", "string, ReactNode, ReactNode", "\"Plain UI\"", "The name and the mark over the sidebar, and what stands at its foot."],
      ["loading", "boolean", "false", "Shows the shape of the table while the first load runs."],
      ["error, onRetry", "string, () => void", "", "Why the records did not load, and what Try again does."],
      ["onSignOut", "() => void", "", "Without it the workspace menu has no Sign out."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "linen-support-screen",
    title: "Linen support",
    category: "workspace",
    description: "The help desk of a support team in four panels on linen: the inboxes, the list, the conversation you answer and what is known about it, with notes, macros, snooze and an assistant.",
    summary: "A help desk in four panels.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import {
  LinenSupportScreen,
  type SupportConversation,
  type SupportCustomer,
  type SupportMacro,
  type SupportPerson,
  type SupportTeam,
} from "@/components/screens/linen-support-screen"

async function call(url: string, method: string, body?: object) {
  const response = await fetch(url, { method, body: body && JSON.stringify(body) })
  if (!response.ok) return { error: "The server did not answer." }
}

export function SupportPage({ me, conversations, customers, people, teams, macros }: {
  me: SupportPerson
  conversations: SupportConversation[]
  customers: SupportCustomer[]
  people: SupportPerson[]
  teams: SupportTeam[]
  macros: SupportMacro[]
}) {
  const router = useRouter()

  return (
    <LinenSupportScreen
      appName="Acme"
      me={me}
      defaultConversations={conversations}
      customers={customers}
      people={people}
      teams={teams}
      macros={macros}
      onUpdate={(ids, values, event) => call("/api/conversations", "PATCH", { ids, values, event })}
      onSend={(id, outgoing) => call(\`/api/conversations/\${id}/parts\`, "POST", outgoing)}
      onCreate={(conversation) => call("/api/conversations", "POST", conversation)}
      onUpdateCustomer={(id, values) => call(\`/api/customers/\${id}\`, "PATCH", values)}
      onAsk={async (question, { id }) => {
        const response = await fetch(\`/api/conversations/\${id}/ask\`, { method: "POST", body: JSON.stringify({ question }) })
        return response.ok ? response.json() : { error: "The assistant did not answer." }
      }}
      onNavigate={(href) => router.push(href)}
    />
  )
}`,
    notes: [
      "One install brings the inbox as a list or a table, search, a dashboard, a new conversation, the command and ready answer windows and the phone design.",
      "Every change shows at once in the list, the counts and the details. When a save throws or answers an error, it goes back and says why. An answer that was not sent is back in the write box.",
      "onSend gets the message and everything that changes with it in one call: closed, snoozed until when, tags, who has it. Save them together.",
      "Leave a callback out and its control is not drawn. Without onUpdate nobody can close, snooze, tag or assign. Without onAsk there is no Assistant tab.",
      "A ready answer fills in {first name} and {my name}, and can close, snooze, tag, assign, move to a team or mark a priority. Those show as chips over the send button, and each can be taken off before it is sent.",
      "Snoozing reads words: fri 2pm, in 3 days, next week, 9 jan. Bring the conversation back on your server when the time comes. The screen does not do it.",
      "replying says who is writing right now. Send it from your own live connection. New messages reach the screen through a new key or by loading again.",
      "An answer of the assistant is plain text with its sources, and can carry a draft. Nothing it writes goes to a customer until somebody presses send.",
      "Messages are plain text. Bold, italic, links, lists and names with an @ are drawn as elements, never as HTML, so what a customer writes cannot run.",
      "Keys work everywhere outside a field: R answers, N writes a note, Z snoozes, A assigns, J and K move, X ticks. The question mark lists all of them.",
      "It has a look of its own, set at the top of the file for light and dark, and the Inter font comes with it. It changes nothing outside this screen.",
    ],
    props: [
      ["me", "SupportPerson", "", "The teammate who is signed in: id, name, email, away."],
      ["defaultConversations", "SupportConversation[]", "[]", "The conversations to start with, each with its messages, notes and events in parts."],
      ["customers", "SupportCustomer[]", "[]", "Who wrote them, with the data, tags and notes for the details."],
      ["people", "SupportPerson[]", "[]", "Everyone on the team, you too. For assigning, mentions and the dashboard."],
      ["teams", "SupportTeam[]", "[]", "The team inboxes. sign is an emoji or a letter."],
      ["views", "SupportView[]", "[]", "Lists people saved: by channel, team, tag or priority."],
      ["macros", "SupportMacro[]", "[]", "Answers to use again, with what else they do. often puts one at the top."],
      ["tags", "string[]", "[]", "The tags to choose from. A new one can be written too."],
      ["attributes", "SupportAttribute[]", "[]", "The fields of a conversation, in order. One with options is a menu, one without is a text field."],
      ["replying", "Record<string, string>", "", "Who is writing an answer right now: the id of the conversation and of the teammate."],
      ["now", "string", "", "The time it is, as ISO. It runs on from there. Without it, the time of the newest message until the page runs, then the clock of the device."],
      ["timeZone", "string", "", "Where the clock is, such as Europe/Lisbon. Without it, the zone of the reader's own computer."],
      ["loading", "boolean", "false", "Shows grey shapes in the panels."],
      ["error", "string", "", "Why the conversations could not be loaded."],
      ["onRetry", "() => void", "", "Adds Try again to the error."],
      ["onUpdate", "(ids: string[], values: Partial<SupportConversation>, event?: SupportPart) => SaveAnswer", "", "Save new values of one or more conversations. event is the line it adds to them."],
      ["onSend", "(id: string, outgoing: OutgoingPart) => SaveAnswer", "", "Send an answer or keep a note, with what else changes, in one go. Without it people can only read."],
      ["onCreate", "(conversation: SupportConversation) => Created<SupportConversation>", "", "Start a conversation. Answer the saved one, so it gets the id of your server."],
      ["onDeleteNote", "(id: string, partId: string) => SaveAnswer", "", "Take back a note you wrote."],
      ["onUpdateCustomer", "(id: string, values: Partial<SupportCustomer>) => SaveAnswer", "", "Save the tags of a customer and the notes on them."],
      ["onCreateView", "(view: SupportView) => Created<SupportView>", "", "Save a new view."],
      ["onAttach", "(file: File) => Promise<SupportFile | { error: string }>", "", "Upload a file and answer it. Without it there is no paperclip."],
      ["onAsk", "(question: string, conversation: SupportConversation) => Promise<SupportAnswer | { error: string }>", "", "Ask the assistant about the open conversation. Answer the text, its sources and maybe a draft."],
      ["onAwayChange", "(away: boolean) => SaveAnswer", "", "Adds Away to the menu under your face."],
      ["onChange", "(conversations: SupportConversation[]) => void", "", "Called with the whole list once a change is saved."],
      ["onOpenChange", "(id: string | null) => void", "", "Called when another conversation opens, to keep it in the address."],
      ["defaultPage", "\"inbox\" | \"search\" | \"dashboard\" | \"new\"", "\"inbox\"", "The page to start on."],
      ["defaultPlace", "SupportPlace", "\"all\"", "The inbox to start in: mine, mentions, created, all, unassigned, spam, or team:, person: and view: with an id."],
      ["defaultStatus", "\"open\" | \"snoozed\" | \"closed\"", "\"open\"", "The status the list starts with."],
      ["defaultLayout", "\"list\" | \"table\"", "\"list\"", "The list beside the conversation, or a table over the whole width."],
      ["defaultOpenId", "string | null", "", "The conversation to start with. Without it the first one opens on a wide window. Null opens none."],
      ["defaultSelected", "string[]", "[]", "Conversations that start ticked."],
      ["defaultSearch", "string", "\"\"", "The words the search starts with."],
      ["defaultTab", "\"details\" | \"assistant\"", "\"details\"", "The tab at the end."],
      ["defaultQuestion", "string", "", "A question the Assistant tab starts with."],
      ["defaultDraft", "string", "", "What is already written in the open conversation."],
      ["defaultOpen", "LinenSupportOpen", "", "A window or menu to start with: commands, macros, snooze, assign, tag, send-menu, note or shortcuts."],
      ["apps", "{ label: string; href?: string; icon: ReactNode; here?: boolean }[]", "[]", "The other parts of your app, in the bar at the start. here marks the inbox."],
      ["settingsHref", "string", "", "Adds the settings to that bar."],
      ["onNavigate", "(href: string) => void", "", "Go to a page with your router, in place of a full page load."],
      ["notice", "ReactNode", "", "A strip over the panels, for a trial or a warning."],
      ["appName", "string", "\"Support\"", "The name a screen reader hears for the bar and the logo."],
      ["logo", "ReactNode", "", "Your mark, 20px high."],
      ["className", "string", "", "Added to the outer element. Set a height here if it sits under a header of yours."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "stone-files-screen",
    title: "Stone files",
    category: "workspace",
    description: "Browse the files of a team in tiles or a list. Pick, drag, rename, upload, share and restore them, and open one on a page of its own with comments.",
    summary: "The files of a team, as tiles or a list.",
    usage: `"use client"

import { StoneFilesScreen, type StoneFilesItem, type StoneFilesPerson } from "@/components/screens/stone-files-screen"

async function send(url: string, method: string, body?: object) {
  const response = await fetch(url, { method, body: body && JSON.stringify(body) })
  if (!response.ok) return { error: "Try again." }
}

export function FilesPage({ files, people, me }: { files: StoneFilesItem[]; people: StoneFilesPerson[]; me: string }) {
  return (
    <StoneFilesScreen
      appName="Acme"
      workspace="Acme"
      items={files}
      people={people}
      me={me}
      storage={{ total: 2 * 1024 ** 4 }}
      linkTo={(file) => \`/f/\${file.id}\`}
      onCreate={(items) => send("/api/files", "POST", { items })}
      onUpdate={(ids, values) => send("/api/files", "PATCH", { ids, values })}
      onMove={(ids, folder) => send("/api/files/move", "POST", { ids, folder })}
      onDelete={(ids) => send("/api/files", "DELETE", { ids })}
      onRestore={(ids) => send("/api/files/restore", "POST", { ids })}
      onUpload={async (upload, { signal, progress }) => {
        const response = await fetch(\`/api/files/upload?name=\${encodeURIComponent(upload.name)}&folder=\${upload.parent ?? ""}\`, { method: "POST", body: upload.file, signal })
        if (!response.ok) return { error: "It was not saved." }
        progress(1)
        return response.json()
      }}
    />
  )
}`,
    notes: [
      "One flat list holds everything. A folder is an item with kind set to folder, and parent is the id of the folder an item is in. A deleted item stays in the list with deleted set, and the page for deleted files shows it.",
      "A control is only drawn when its callback is there. Pass only items and you get a browser that reads.",
      "Every change shows at once. If your callback throws or answers { error }, the files go back to how they were and a message says why. Rename, move, delete, star and tags have Undo.",
      "onUpload gets one file at a time, and three run together. Call progress with 0 to 1, and stop when signal says so. Answer with what your server knows, such as id, src and thumbnail. A file that failed stays in the tray with Retry.",
      "fetch can't tell how much of a file has been sent. Use XMLHttpRequest or the client of your storage if you want the bar to move.",
      "Pictures and videos come from thumbnail and src. renderPreview draws the rest, such as the pages of a document, and it wins over both. Without either one a file shows its icon.",
      "A new document, sheet or presentation reaches onCreate as an empty item. Make the real file on your server.",
      "Access goes down from a folder to what is in it, until an item has its own access. The screen only shows it. Check it on your server for each call.",
      "A password for a link goes to onUpdate once, inside link. Send back locked and never the password.",
      "Click, Shift and Cmd click, a drag box, the arrows and typing a name all pick files, as on a desktop. Move in the menu does what dragging does. On a phone, hold a file to pick it. Press ? for all the keys.",
      "It has a look of its own at the top of the file, light and dark, with two fonts from Fontsource. It changes nothing outside this screen.",
    ],
    props: [
      ["items", "StoneFilesItem[]", "[]", "Every folder and file, the deleted ones too."],
      ["people", "StoneFilesPerson[]", "[]", "id, name, email and image. Access, comments and activity name people by id."],
      ["me", "string", "", "The id of the person who is signed in. Without it nobody can write a comment."],
      ["workspace", "string", "\"\"", "The name of the team, above the sidebar."],
      ["suggested", "string[]", "[]", "Ids for the row of cards on the first page."],
      ["sections", "StoneFilesSection[]", "[]", "The groups under Pinned: id, name and the ids of their items. Starred files have their own group."],
      ["activity", "StoneFilesActivity[]", "[]", "What others did. unread puts a number on the bell."],
      ["comments", "StoneFilesComment[]", "[]", "time is the second of a video, and reply is the id of the comment it answers."],
      ["storage", "{ total: number; used?: number; href?: string }", "", "In bytes. Without used it adds up the sizes of the items."],
      ["steps", "{ label: string; done: boolean; href?: string }[]", "[]", "The Get started card. Leave it out and there is no card."],
      ["links", "StoneFilesNavLink[]", "[]", "More places in the sidebar that are pages of your app."],
      ["apps", "StoneFilesNavLink[]", "[]", "The same, under More in the rail."],
      ["defaultUploads", "StoneFilesUpload[]", "[]", "Uploads that start when the screen opens."],
      ["renderPreview", "(item: StoneFilesItem, at: { page?: number; time?: number }) => ReactNode", "", "Draws a file, small in a tile and large on its page. Answer null to use its picture or icon."],
      ["linkTo", "(item: StoneFilesItem) => string", "", "The address people get when they copy a link. Without it nothing copies one."],
      ["onItemsChange", "(items: StoneFilesItem[]) => void", "", "The whole list after each change."],
      ["onCreate", "(items: StoneFilesItem[]) => SaveAnswer | StoneFilesItem[]", "", "New folders, documents, web shortcuts and copies. Answer the saved items to use the ids of your server."],
      ["onUpdate", "(ids: string[], values: Partial<StoneFilesItem>) => SaveAnswer", "", "A new name, a star, tags, who has access, or the link. A value that was taken away is null."],
      ["onMove", "(ids: string[], folder: string | undefined) => SaveAnswer", "", "No folder means the first page."],
      ["onDelete, onRestore, onDeleteForever", "(ids: string[]) => SaveAnswer", "", "Into the deleted files, back from them, and gone for good."],
      ["onUpload", "(upload: StoneFilesUpload, by: { progress: (part: number) => void; signal: AbortSignal }) => Promise<Partial<StoneFilesItem> | { error: string } | void>", "", "Sends one file."],
      ["onDownload", "(ids: string[]) => void", "", "Start the download in your app."],
      ["onSectionsChange", "(sections: StoneFilesSection[]) => SaveAnswer", "", "All the groups under Pinned after a change."],
      ["onReadActivity", "(ids: string[]) => SaveAnswer", "", "The ones that were marked as read."],
      ["onComment, onUpdateComment, onDeleteComment", "(comment) => SaveAnswer, (id, values) => SaveAnswer, (ids) => SaveAnswer", "", "Write or answer, edit or resolve, and delete with its answers."],
      ["onInvite", "(people: string[], role: \"edit\" | \"view\", message: string) => SaveAnswer", "", "Asks people to join the team, by email address."],
      ["onInstallApp, onSignOut", "() => void", "", "The button for your desktop app, and signing out."],
      ["onNavigate", "(href: string) => void", "", "Use your own router for the links."],
      ["loading", "boolean", "false", "Shows grey shapes where the files will be."],
      ["error, onRetry", "string, () => void", "", "Why the files did not load, and the button that tries again."],
      ["defaultView", "\"files\" | \"shared\" | \"deleted\"", "\"files\"", "The page it starts on."],
      ["defaultFolder, defaultFile", "string", "", "The id of the folder or the file that starts open."],
      ["defaultLayout", "\"tiles\" | \"list\"", "tiles, a list on a phone", "How the files are shown at first."],
      ["defaultSelected", "string[]", "[]", "The files that start picked."],
      ["defaultQuery", "string", "\"\"", "Starts with a search."],
      ["defaultOpen", "StoneFilesOpen", "", "Starts with something open: new, activity, folder, share, settings, move, menu, info, comments, keys or people."],
      ["now", "string", "the clock", "The time now, as an ISO text."],
      ["appName, logo", "string, ReactNode", "\"Plain UI\"", "Your name, and your mark at the top of the rail."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "counter-orders-screen",
    title: "Counter orders",
    category: "workspace",
    description: "The orders of a shop: a list with saved views, filters and bulk actions, one order with fulfillment, refunds, edits and a timeline, and a new order with drafts.",
    summary: "The orders of a shop, from new to refunded.",
    usage: `"use client"

import { CounterOrdersScreen, type Order, type OrderCustomer, type OrderProduct, type OrderStaff } from "@/components/screens/counter-orders-screen"

async function send(method: string, url: string, body?: object) {
  const response = await fetch(url, { method, body: JSON.stringify(body) })
  if (!response.ok) return { error: "That was not saved. Try again." }
}

export function OrdersPage({ orders, products, customers, staff, me }: { orders: Order[]; products: OrderProduct[]; customers: OrderCustomer[]; staff: OrderStaff[]; me: OrderStaff }) {
  return (
    <CounterOrdersScreen
      appName="Acme"
      defaultOrders={orders}
      products={products}
      customers={customers}
      staff={staff}
      me={me}
      currency="USD"
      tax={{ name: "Sales tax", rate: 8.875 }}
      shippingRates={[{ name: "Standard", price: 600 }]}
      carriers={[{ name: "Parcel Post", href: "https://parcelpost.example/track/{number}" }]}
      onUpdate={(order, action) => send("POST", \`/api/orders/\${order.id}/actions\`, action)}
      onCreate={(order) => send("POST", "/api/orders", order)}
      onDeleteDraft={(id) => send("DELETE", \`/api/drafts/\${id}\`)}
      onViewsChange={(views) => send("PUT", "/api/order-views", views)}
    />
  )
}`,
    notes: [
      "One install has the list, an order, the refund, the edit, the drafts and a new order, with their windows, empty states and waits. All of them read the same orders, so a refund also changes the list and the numbers above it.",
      "Every amount is a whole number in the smallest unit of the currency, so 1850 is $18.50. You never pass a total. orderSums works out the subtotal, the discount, the tax and the balance from the lines, payments and refunds, and you can import it for your own pages.",
      "onUpdate gets the whole order and an action that says what was done, such as fulfill, refund or tags. Save the action, and not the whole order, when more people work in one shop.",
      "The screen only records a refund, a payment, an invoice or a message to a customer. Your server has to move the money and send the email. Check the amounts there again.",
      "A change shows at once. When its save fails, the screen puts the order back and shows your message. In the demo that happens when you mark order #1044 as fulfilled.",
      "Notes, tags and a new order wait for Save in the black bar. Leaving with changes that are not saved asks first, on the refund and the edit too. Closing the tab asks in the words of the browser.",
      "Leave out a callback and its controls are gone. Without onUpdate, onCreate and onDeleteDraft people can read, search, print and export the orders.",
      "The dates are in the time of the shop and have no zone. Pass now in the same time, or the numbers for today count the wrong orders.",
      "Search, filters, sorting and pages run in the browser. For many thousands of orders, send the last few months.",
      "Restocking changes the counts in the product window until the page reloads. The action has the lines, so your server can keep the real count.",
      "Print makes a packing slip for each order, with no prices. Export makes a CSV file in the browser.",
      "It has a look of its own, set at the top of the file, light and dark. --bar is the black top bar, and --wait, --owed, --done and --new are the colours of the badges.",
    ],
    props: [
      ["defaultOrders", "Order[]", "[]", "The orders and the drafts to start with, when the screen keeps the list. A draft has draft set."],
      ["orders, onOrdersChange", "Order[], (orders: Order[]) => void", "", "For an app that keeps the list itself."],
      ["onUpdate", "(order: Order, action: OrderAction) => Promise<SaveAnswer> | SaveAnswer", "", "Save one change to an order. Answer { error } to take it back."],
      ["onCreate", "(order: Order) => Promise<Order | SaveAnswer> | Order | SaveAnswer", "", "Save a new order or a new draft. Answer the saved one to use its id and number."],
      ["onDeleteDraft", "(id: string) => Promise<SaveAnswer> | SaveAnswer", "", "Delete a draft."],
      ["onCreateLabel", "(order: Order) => void", "", "Shows Create shipping label. Open your own page for it."],
      ["products", "OrderProduct[]", "[]", "What can be added to an order: a title, an image and variants with a price and a stock."],
      ["customers", "OrderCustomer[]", "[]", "Who a new order can be for. The customers of the orders are added to them."],
      ["staff", "OrderStaff[]", "[]", "Who did what on the timeline, and who a comment can mention."],
      ["me", "OrderStaff", "{ id: \"me\", name: \"You\" }", "Who is signed in. People can change only their own comments."],
      ["views", "OrderView[]", "five views", "The tabs over the list. A view with fixed set can be copied, but not renamed or deleted."],
      ["onViewsChange", "(views: OrderView[]) => Promise<SaveAnswer> | SaveAnswer", "", "Save the views. Without it nobody can make one."],
      ["currency", "string", "\"USD\"", "The code of the currency."],
      ["weightUnit", "string", "\"lb\"", "The unit of the weights."],
      ["tax", "{ name: string; rate: number }", "", "The tax on a new order, in percent."],
      ["shippingRates", "{ name: string; price: number }[]", "[]", "The rates to pick from for shipping."],
      ["carriers", "{ name: string; href?: string }[]", "[]", "Who brings the parcels. {number} in href becomes the tracking number."],
      ["now", "string", "the time of the device", "Now, in the time of the shop, such as 2026-12-24T14:30:00. The clock goes on from there."],
      ["pageSize", "number", "25", "How many orders a page has."],
      ["defaultPlace", "OrdersPlace", "{ page: \"orders\" }", "Where it opens: orders, drafts, order, refund, edit or create, with a filter, a selection or a window."],
      ["onPlaceChange", "(place: OrdersPlace) => void", "", "Called on each move, to keep the address in step."],
      ["links, channels, footerLinks", "ShopLink[]", "", "The other pages in the sidebar: label, href, icon and count."],
      ["accountLinks", "ShopLink[]", "", "The links in the account menu."],
      ["onNavigate", "(href: string) => void", "", "Called for each link that leaves the screen. Give it your router."],
      ["helpHref", "string", "", "Shows the link under the list."],
      ["mapHref", "(address: OrderAddress) => string", "", "Shows View map under an address."],
      ["loading", "boolean", "false", "Shows the skeleton."],
      ["error, onRetry", "string, () => void", "", "Shows what went wrong instead of the page, with Try again."],
      ["appName, logo", "string, ReactNode", "\"Acme\"", "Your name and mark in the top bar."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "meadow-home-screen",
    title: "Meadow home",
    category: "workspace",
    description: "The home of a small company in the middle of a pale green page: starred projects you drag into order, your schedule and what is yours to do. Projects open with their tools as cards, to-dos on a curve you can drag, messages and talks.",
    summary: "Projects, a schedule and your to-dos on one page.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { MeadowHomeScreen, type HomeActivity, type HomeList, type HomePerson, type HomeProject, type HomeTodo } from "@/components/screens/meadow-home-screen"

async function save(method: string, url: string, body?: object) {
  const response = await fetch(url, { method, body: body && JSON.stringify(body) })
  if (!response.ok) return { error: "That was not saved. Try again." }
}

export function HomePage(props: { me: HomePerson; people: HomePerson[]; projects: HomeProject[]; lists: HomeList[]; todos: HomeTodo[]; activity: HomeActivity[]; now: string }) {
  const router = useRouter()

  return (
    <MeadowHomeScreen
      company="Acme"
      me={props.me}
      people={props.people}
      defaultProjects={props.projects}
      defaultLists={props.lists}
      defaultTodos={props.todos}
      activity={props.activity}
      now={props.now}
      timeZone="Europe/Lisbon"
      onCreateProject={(project) => save("POST", "/api/projects", project)}
      onUpdateProject={(id, values) => save("PATCH", \`/api/projects/\${id}\`, values)}
      onOrderProjects={(ids) => save("PUT", "/api/projects/order", ids)}
      onCreateTodo={(todo) => save("POST", "/api/todos", todo)}
      onUpdateTodo={(id, values) => save("PATCH", \`/api/todos/\${id}\`, values)}
      onOrderTodos={(listId, ids) => save("PUT", \`/api/lists/\${listId}/order\`, ids)}
      onComment={(comment) => save("POST", "/api/comments", comment)}
      toolHref={(project, tool) => \`/projects/\${project}/\${tool}\`}
      onNavigate={(href) => router.push(href)}
    />
  )
}`,
    notes: [
      "One install has the home page and the pages behind it: a project, its messages, one message, to-dos with the curve, one to-do, the chat, the schedule and all activity. Your own tasks, events, bookmarks, activity and notes open from the bar at the bottom.",
      "Everything is in one list of its kind, and points at its project or its list by id. Comments are one list too: on is the id of a message, a to-do, a question or a talk. The chat of a project uses the id of the project.",
      "Every change shows at once and is saved after. When a callback throws or answers { error }, the change goes back and the reason is shown. A create may answer the saved item, so your own id is used.",
      "Leave a callback out and its control is not drawn. Without any of them the screen only reads.",
      "Projects and to-dos are dragged with the mouse, with a finger after holding it for a moment, or with Alt and an arrow key. Escape puts back what you hold. The dots on the curve and the hand of the gauge take the arrow keys, Page Up, Page Down, Home and End.",
      "Hold Shift for a moment and the keys appear beside what they open. Shift with J searches, Cmd or Ctrl with J or K does too. The menu under your face lists them all.",
      "Files, the card board and the questions are cards on the project. They have no page here: toolHref says where they go. Messages take plain text with **bold**, lists and links, never HTML.",
      "now is the time on your server. It keeps the greeting, the days and the ages of things the same on the server and in the browser. Pass timeZone with it.",
      "The green, the paper and the colours of the cards are at the top of the file, light and dark. The drop under the buttons goes through five papers. It changes nothing outside this screen. The font is Public Sans, which is free.",
      "It is as tall as the window and scrolls inside. Below 1180px the activity goes under the projects and the news lies over the page. On a phone the bar at the bottom has icons.",
    ],
    props: [
      ["me", "HomePerson", "a person called You", "Who is signed in: id, name and role."],
      ["people", "HomePerson[]", "[]", "Everyone, you too. Their initials are drawn on a colour that stays the same for each id."],
      ["defaultProjects", "HomeProject[]", "[]", "id, name, about, client, hue, people, everyone, starred, visitedAt, starts, ends and tools."],
      ["defaultLists", "HomeList[]", "[]", "The to-do lists of all projects. onCurve puts one on the curve as a dot in its hue."],
      ["defaultTodos", "HomeTodo[]", "[]", "listId, title, people, due, notes, done, by, and next for the ones on top of your own tasks."],
      ["defaultMessages", "HomeMessage[]", "[]", "projectId, title, kind, by, at and text."],
      ["defaultComments", "HomeComment[]", "[]", "What people wrote, with on for the thing it is about. The chats and the talks are in here too."],
      ["defaultCheers", "HomeCheer[]", "[]", "A word or an emoji on a message or a comment, up to 16 letters."],
      ["defaultEvents", "HomeEvent[]", "[]", "projectId, title, day, from, to and people. Without from it lasts all day."],
      ["defaultCurves", "HomeCurve[]", "[]", "Every update of the curve: the place of each list from 0 to 100, who moved it and a note. The newest one counts."],
      ["defaultProgress", "HomeProgress[]", "[]", "Every update of how far along a project is: value, mood and a note. The newest one counts."],
      ["defaultNews", "HomeNews[]", "[]", "What is new for you, with the place it opens. read moves it down."],
      ["defaultTalks", "HomeTalk[]", "[]", "Direct talks: the other people, and how much is unread."],
      ["defaultBookmarks", "HomeBookmark[]", "[]", "The ids of messages, to-dos and projects."],
      ["defaultNotes", "string", "\"\"", "The text of My notes. It is saved a moment after you stop typing."],
      ["activity", "HomeActivity[]", "[]", "What happened, the newest first. What you do here goes on top until you pass a new list."],
      ["files, columns, questions", "HomeFile[], HomeColumn[], HomeQuestion[]", "[]", "What the cards for the files, the card board and the questions show."],
      ["now, timeZone", "string, string", "the newest activity, \"UTC\"", "The time it is, as ISO, and where the clock is."],
      ["loading", "boolean", "false", "Draws the page in grey blocks."],
      ["error, onRetry", "string, () => void", "", "Why it did not load, and what Try again does."],
      ["onCreateProject", "(project: HomeProject) => Created<HomeProject>", "", "Shows Make a new project."],
      ["onUpdateProject", "(id: string, values: Partial<HomeProject>) => SaveAnswer", "", "The star, the name, the dates, the people and the tools. A value that was taken away is null."],
      ["onOrderProjects", "(ids: string[]) => SaveAnswer", "", "The starred projects in their new order. Turns on dragging them."],
      ["onCreateList, onUpdateList", "(list: HomeList) => Created<HomeList>, (id: string, values: Partial<HomeList>) => SaveAnswer", "", "A new list, its colour, and whether it is on the curve."],
      ["onCreateTodo", "(todo: HomeTodo) => Created<HomeTodo>", "", "Shows Add a to-do."],
      ["onUpdateTodo", "(id: string, values: Partial<HomeTodo>) => SaveAnswer", "", "Ticked off, words, people, day, notes, another list, or up next. A value that was taken away is null."],
      ["onDeleteTodo", "(id: string) => SaveAnswer", "", "Undo after it makes the to-do again with onCreateTodo."],
      ["onOrderTodos", "(listId: string, ids: string[]) => SaveAnswer", "", "The open to-dos of one list in their new order."],
      ["onCreateMessage, onUpdateMessage", "(message: HomeMessage) => Created<HomeMessage>, (id: string, values: Partial<HomeMessage>) => SaveAnswer", "", "Post a message, and edit your own. A value that was taken away is null."],
      ["onComment, onUpdateComment, onDeleteComment", "(comment: HomeComment) => Created<HomeComment>, (id: string, text: string) => SaveAnswer, (id: string) => SaveAnswer", "", "Comments, chat and talks. You edit and delete only your own."],
      ["onCheer, onDeleteCheer", "(cheer: HomeCheer) => Created<HomeCheer>, (id: string) => SaveAnswer", "", "Shows the smile, and lets you take your own back."],
      ["onCreateEvent", "(event: HomeEvent) => Created<HomeEvent>", "", "Shows New event."],
      ["onMoveCurve", "(curve: HomeCurve) => Created<HomeCurve>", "", "Lets the dots be dragged. Called once, on Save this update."],
      ["onProgress", "(progress: HomeProgress) => Created<HomeProgress>", "", "Lets the hand of the gauge be moved."],
      ["onReadNews", "(ids: string[], read: boolean) => SaveAnswer", "", "One, or all of them with Mark all read."],
      ["onReadTalk, onCreateTalk", "(id: string) => SaveAnswer, (talk: HomeTalk) => Created<HomeTalk>", "", "A talk was opened, and a new one with somebody."],
      ["onBookmark", "(id: string, on: boolean) => SaveAnswer", "", "Shows Bookmark on messages, to-dos and projects."],
      ["onSaveNotes", "(text: string) => SaveAnswer", "", "Lets My notes be written in."],
      ["defaultTint, onTintChange", "HomeTint, (tint: HomeTint) => void", "\"green\"", "The paper of the page: green, blue, cream, pink or purple."],
      ["defaultPlace, onPlaceChange", "HomePlace, (place: HomePlace) => void", "the home page", "The page it starts on, with the id of the project, the message or the to-do, and each new one to keep the address in step."],
      ["defaultMine", "HomeMine", "", "Starts with one of your own things open: tasks, events, bookmarks, activity or notes."],
      ["defaultOpen, defaultSearch", "HomeOpen, string", "", "Starts with a window open: jump, news, progress or new-project. The second is typed in the jump box."],
      ["defaultDay", "string", "today", "The day picked in the calendar on the home page, yyyy-mm-dd."],
      ["toolHref", "(projectId: string, tool: HomeTool) => string", "", "Where the files, the card board and the questions go. Without it their titles are no links."],
      ["links", "{ label: string; href: string }[]", "[]", "In the menu under your face."],
      ["inviteHref", "string", "", "Shows Invite people."],
      ["onNavigate", "(href: string) => void", "", "Go to a page with your router, in place of a full page load."],
      ["company", "string", "the app name", "On top of the projects."],
      ["appName, logo", "string, ReactNode", "\"Plain UI\"", "Your name and mark at the top."],
      ["className", "string", "", "For the outer element. It is as tall as the window."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "stitch-checkout-screen",
    title: "Stitch checkout",
    category: "billing",
    description: "The checkout of a clothes shop in four steps on one page: contact, delivery or pick up, payment with gift cards, and review. A finished step folds to one line with Edit, the bag stays beside it with sizes and a promo code, and a placed order can become an account.",
    summary: "A clothes shop checkout in four steps.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { StitchCheckoutScreen } from "@/components/screens/stitch-checkout-screen"

async function post(url: string, body?: object) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body ?? {}) })
  return response.json()
}

export function CheckoutPage({ items, account, shops }) {
  const router = useRouter()

  return (
    <StitchCheckoutScreen
      appName="Acme"
      items={items}
      account={account}
      shops={shops}
      payment={(look) => <YourCardFields look={look} />}
      onSignIn={() => router.push("/sign-in?next=/checkout")}
      onMethods={(to) => post("/api/delivery", to)}
      onQuote={(choice) => post("/api/bag/quote", choice)}
      onPlace={(order, payment) => placeOrder(order, payment)}
      onCheck={(key) => post("/api/pay/check", { key })}
      onItemsChange={(items) => post("/api/bag", { items })}
      onCreateAccount={(password) => post("/api/account", { password })}
      shopHref="/"
      orderHref="/orders/"
      onNavigate={(href) => router.push(href)}
    />
  )
}`,
    notes: [
      "The screen has no card fields of its own. Pass your provider's hosted fields as payment. They stay on the page, hidden, while the last step is open, because a provider needs them there.",
      "Every sum comes from onQuote, in the smallest unit of the currency. It is asked again when the bag, the delivery, the promo code or the gift cards change.",
      "When onPlace answers an error with at, such as at: \"postcode\", the step with that field opens again and the field says why.",
      "onMethods gets the country and the postcode. An empty list says that you don't deliver there.",
      "When gift cards pay for all of it, the card fields go away and payWith is empty.",
      "A size with less left than they want can't be picked, and a size with three or fewer says so.",
      "Check the number that is left again when the order is placed.",
      "A button whose callback is missing is not drawn.",
      "It has a look of its own, set at the top of the file, in light and dark, and it uses Hanken Grotesk from Fontsource. It keeps its own density.",
    ],
    props: [
      ["appName", "string", '"Acme"', "Your app's name."],
      ["logo", "ReactNode", "", "Your mark, about 26px. The name is written beside it."],
      ["items", "StitchItem[]", "[]", "What is in the bag."],
      ["account", "StitchAccount", "", "Who is signed in, with their addresses and cards. Leave it out for a guest."],
      ["countries", "{ code: string; name: string }[]", "10 countries", "Where you deliver."],
      ["shops", "StitchShop[]", "[]", "Where people can pick it up. With none there is no pick up."],
      ["ways", "StitchWay[]", "[]", "Other ways to pay than a card."],
      ["start", "object", "", "What is known already, such as the email, the address or a promo code."],
      ["returns", "string", '"Send anything back within 30 days, for free."', "What you promise about sending things back."],
      ["currency", "string", '"USD"', "The currency of every amount."],
      ["locale", "string", '"en-US"', "For money and dates."],
      ["payment", "ReactNode | (look) => ReactNode", "", "Your provider's payment fields."],
      ["paymentStatus", '"loading" | "ready" | "failed"', "", "What your provider says of its fields."],
      ["onPaymentRetry", "() => void", "", "Load the fields again."],
      ["onSignIn", "() => void", "", "Opens your sign in page."],
      ["onMethods", "(to: { country: string; postcode: string }) => Promise<StitchMethod[] | { error: string }>", "", "The days a parcel can come."],
      ["onQuote", "(choice: StitchChoice) => Promise<StitchQuote | { error: string }>", "", "The delivery, the tax, what a code and gift cards take off, and the total."],
      ["onPlace", "(order: StitchOrder, payment: Payment) => StitchAnswer", "", "Place the order. Answer its number, or the field that is wrong."],
      ["onCheck", "(key: string) => PayAnswer", "", "Ask what became of a payment whose answer never came."],
      ["onItemsChange", "(items: { id: string; size: string; quantity: number }[]) => void", "", "Runs when a size changes or something is removed."],
      ["onCreateAccount", "(password: string) => SaveAnswer", "", "Make an account from the order."],
      ["onNavigate", "(href: string) => void", "", "Handle links with your router."],
      ["shopHref", "string", "", "Where Back to the shop goes."],
      ["orderHref", "string", "", "Where an order is followed. The number is put behind it."],
      ["loading", "boolean", "false", "Shows the shape of the page while data loads."],
      ["error", "string", "", "Shows this message in place of the page."],
      ["onRetry", "() => void", "", "Adds Try again to the error."],
      ["defaultView", "StitchView", '"checkout"', "checkout or placed."],
      ["defaultStep", "StitchStep", '"contact"', "contact, delivery, payment or review."],
      ["defaultOrderId", "string", "", "The number, when the page opens on placed."],
      ["defaultProblem", "PayProblemKind", "", "Starts with this payment problem showing, for a page the bank sent back to."],
      ["onStepChange", "(step: StitchStep) => void", "", "Runs when another step opens."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "glacier-checkout-screen",
    title: "Glacier checkout",
    category: "billing",
    description: "A hosted page that sells one product: a fixed price, by seat, pay what you want, free or by use, with a trial, a discount, your own questions and tax. Then a page that waits, a page with the key and the files, and a customer page for orders, subscriptions and invoices.",
    summary: "A hosted page that sells one product.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { GlacierCheckoutScreen } from "@/components/screens/glacier-checkout-screen"

async function post(url: string, body?: object) {
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body ?? {}) })
  return response.json()
}

export function CheckoutPage({ product, customer }) {
  const router = useRouter()

  return (
    <GlacierCheckoutScreen
      appName="Acme"
      product={product}
      customer={customer}
      fields={[{ id: "found", label: "How did you find us?", kind: "text" }]}
      payment={(look) => <YourCardFields look={look} />}
      onQuote={(choice) => post("/api/checkout/quote", { productId: product.id, ...choice })}
      onPay={(order, payment) => pay(order, payment)}
      onCheck={(key) => post("/api/pay/check", { key })}
      onReady={(orderId) => post("/api/orders/ready", { orderId })}
      onCancel={(id) => post("/api/subscriptions/cancel", { id })}
      onResume={(id) => post("/api/subscriptions/resume", { id })}
      onNavigate={(href) => router.push(href)}
      termsHref="/terms"
      privacyHref="/privacy"
    />
  )
}`,
    notes: [
      "The screen has no card fields of its own. Pass your provider's hosted fields as payment.",
      "Every sum comes from onQuote, in the smallest unit of the currency. It is asked again when the seats, the price they chose, the country, the postcode, the tax ID or the code change.",
      "Check the least amount on your server too, when people choose the price.",
      "later in the quote is a list, so a discount that ends shows both prices with their days.",
      "onReady answers once the key or the files exist. Until then the page waits, and it says that closing it is fine.",
      "Files open through onNavigate or as a link. Make the links on your server, and let them run out.",
      "A button whose callback is missing is not drawn.",
      "It has a look of its own, set at the top of the file, in light and dark, and it uses Geist and Geist Mono from Fontsource. It keeps its own density.",
    ],
    props: [
      ["appName", "string", '"Acme"', "Your app's name."],
      ["logo", "ReactNode", "", "Your mark, about 24px. The name is written beside it."],
      ["product", "GlacierProduct", "", "What is for sale, with one of five kinds of price."],
      ["fields", "GlacierField[]", "[]", "Your own questions: a text, a list or a box to tick."],
      ["countries", "{ code: string; name: string }[]", "12 countries", "The countries for the tax."],
      ["start", "Partial<GlacierOrder>", "", "What is known already, such as the email or a code."],
      ["customer", "GlacierCustomer", "", "Orders, subscriptions and cards, for the customer page."],
      ["currency", "string", '"USD"', "The currency of every amount."],
      ["locale", "string", '"en-US"', "For money and dates."],
      ["payment", "ReactNode | (look) => ReactNode", "", "Your provider's payment fields."],
      ["paymentStatus", '"loading" | "ready" | "failed"', "", "What your provider says of its fields."],
      ["onPaymentRetry", "() => void", "", "Load the fields again."],
      ["onQuote", "(choice: GlacierChoice) => Promise<GlacierQuote | { error: string }>", "", "The lines, what is due today and each price after."],
      ["onPay", "(order: GlacierOrder, payment: Payment) => { orderId: string } | PayAnswer", "", "Take the payment."],
      ["onCheck", "(key: string) => PayAnswer", "", "Ask what became of a payment whose answer never came."],
      ["onReady", "(orderId: string) => Promise<GlacierThing[] | { error: string }>", "", "Answers when the key, the files or the invitation are ready."],
      ["onChangeQuote", "(subscriptionId: string, optionId: string) => Promise<PayQuote | { error: string }>", "", "What a change costs."],
      ["onChange", "(change: GlacierChange, payment: Payment) => { subscription: GlacierSubscription } | PayAnswer", "", "Change a subscription."],
      ["onSettle", "(bill: GlacierBill, payment: Payment) => { subscription: GlacierSubscription } | PayAnswer", "", "Pay a bill that failed."],
      ["onCancel", "(subscriptionId: string) => SaveAnswer", "", "Cancel at the end of the paid time."],
      ["onResume", "(subscriptionId: string) => SaveAnswer", "", "Take a cancellation back."],
      ["onInvoice", "(orderId: string, details: { name: string; address: string; taxId: string }) => SaveAnswer", "", "Make the invoice and open it."],
      ["onNavigate", "(href: string) => void", "", "Handle links with your router."],
      ["termsHref", "string", "", "Your terms."],
      ["privacyHref", "string", "", "Your privacy page."],
      ["loading", "boolean", "false", "Shows the shape of the page while data loads."],
      ["error", "string", "", "Shows this message in place of the page."],
      ["onRetry", "() => void", "", "Adds Try again to the error."],
      ["defaultView", "GlacierView", '"checkout"', "checkout, waiting, done or customer."],
      ["defaultOrderId", "string", "", "The order, when the page opens on waiting or done."],
      ["defaultProblem", "PayProblemKind", "", "Starts with this payment problem showing, for a page the bank sent back to."],
      ["onViewChange", "(view: GlacierView) => void", "", "Runs when the screen moves to another page."],
      ["className", "string", "", "Added to the outer element."],
    ],
    height: 900,
    mode: "light",
  },
  {
    name: "dusk-budget-screen",
    title: "Dusk budget",
    category: "money",
    description: "One person's money: what is left this month against a steady pace, new transactions to look at, categories with budgets, what comes back every month, and accounts. Details open beside the list.",
    summary: "One person's money, month by month.",
    usage: `"use client"

import { DuskBudgetScreen, type DuskAccount, type DuskCategory, type DuskFix, type DuskRecurring, type DuskTransaction } from "@/components/screens/dusk-budget-screen"

type Props = { accounts: DuskAccount[]; categories: DuskCategory[]; transactions: DuskTransaction[]; recurring: DuskRecurring[]; fixes: DuskFix[]; today: string }

/* Answer { error } when it did not work. The screen then puts back what it showed. */
async function save(path: string, body: unknown) {
  const response = await fetch(\`/api/\${path}\`, { method: "POST", body: JSON.stringify(body) })
  if (!response.ok) return { error: "That was not saved." }
}

export function MoneyPage(props: Props) {
  return (
    <DuskBudgetScreen
      {...props}
      appName="Acme"
      onChange={(ids, change) => save("transactions", { ids, change })}
      onRule={(rule) => save("rules", rule)}
      onBudget={(category, budget) => save(\`categories/\${category}\`, { budget })}
      onDismiss={(fix) => save(\`fixes/\${fix}/dismiss\`, {})}
    />
  )
}`,
    notes: [
      "Money is whole cents. Money that goes out is below zero, and what is owed is a balance above zero.",
      "A transaction that is left out counts nowhere, such as a move between two accounts of the same person.",
      "A split has to add up to the cent before it can be saved, and the budget counts each part in its own category.",
      "onChange gets several ids when everything that waits is marked as reviewed at once, so save them together.",
      "Picking a category can also make a rule for the same name. onRule gets it after the change.",
      "How far a budget is used is said in words and money beside the bar, not only with its colour.",
      "Keys on the list: the arrows or J and K move, R marks one as reviewed and X leaves it out. Each is on a button too.",
      "fixes are small things that look wrong, found by you. Each has one action and can be dismissed.",
      "Below 1180px the details come up from the bottom edge, over the list.",
      "It has a look of its own, set at the top of the file, light and dark. The font is Outfit, which comes with the install.",
    ],
    props: [
      ["accounts", "DuskAccount[]", "[]", "Cash, invested and owed, with one balance a day in history."],
      ["categories", "DuskCategory[]", "[]", "Name, emoji, colour and a budget for a month."],
      ["transactions", "DuskTransaction[]", "[]", "The newest first."],
      ["recurring", "DuskRecurring[]", "[]", "What comes back, with its day of the month."],
      ["fixes", "DuskFix[]", "[]", "Things that look wrong, with the change that puts them right."],
      ["onChange", "(ids: string[], change: DuskChange) => SaveAnswer", "", "Saves a category, a note, a split, reviewed or left out. A value that is taken away comes as null."],
      ["onRule", "(rule: DuskRule) => SaveAnswer", "", "Saves a rule for a name."],
      ["onBudget", "(category: string, budget: number) => SaveAnswer", "", "Saves a budget."],
      ["onDismiss", "(fix: string) => SaveAnswer", "", "Takes a card away."],
      ["onConnect", "() => void", "", "Connect a bank. Without it there is no button."],
      ["today", "string", "", "yyyy-mm-dd"],
      ["currency, locale", "string", "\"USD\", \"en-US\"", "How money and dates are written."],
      ["defaultPage, defaultOpen", "DuskPage, string", "\"overview\"", "Where it opens, and the transaction, category or account that is open."],
      ["loading, error, onRetry", "boolean, string, () => void", "", "While it loads, and when it did not."],
      ["appName, logo", "string, ReactNode", "\"Plain\"", "Your name and mark."],
      ["className", "string", "", "Classes for the outer element."],
    ],
    height: 900,
    mode: "light",
  },
];

export const SCREEN_COUNT = SCREENS.length;

export function findScreen(name: string) {
  return SCREENS.find((s) => s.name === name);
}

export function screensIn(id: ScreenCategory) {
  return SCREENS.filter((s) => s.category === id);
}
