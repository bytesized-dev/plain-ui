"use client";

import { useState } from "react";

import { PlainMark } from "@/components/blocks/plain-mark";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

import { arrive, type Wish } from "./api";
import { TextButton } from "./box";
import { JoinWindow } from "./join-window";
import { enter, sendCode, SignIn, Top, type Failed } from "./sign-in";
import { TO_ACCOUNT } from "./who";

export type Arrival = { kind: "form"; failed?: Failed; wish: Wish } | { kind: "email"; email: string; code: string } | { kind: "done" };

/** Opened from the email. It waits for a press, because some inboxes open every link to check it. */
function FromEmail({ email, code, onOther }: { email: string; code: string; onOther: () => void }) {
  const [state, setState] = useState<"ready" | "busy" | "expired" | "sent">("ready");
  const [error, setError] = useState("");

  async function press() {
    /* The code goes out of the address, so it stays out of the history. */
    window.history.replaceState(null, "", "/signin");
    setState("busy");
    setError("");
    const answer = await enter(email, code);
    if (answer.ok) return arrive();
    if (answer.status === 0 || answer.status === 429 || answer.status >= 500) {
      setError(answer.error);
      return setState("ready");
    }
    setState("expired");
  }
  async function again() {
    setState("busy");
    const wrong = await sendCode(email);
    setError(wrong ?? "");
    setState(wrong ? "expired" : "sent");
  }

  const who = <span className="wrap-anywhere text-ink">{email}</span>;
  if (state === "sent") return <div role="status"><Top title="Look in your inbox">A new email is on its way to {who}. Use the button in it.</Top></div>;
  const old = state === "expired";
  return (
    <div className="grid gap-7">
      <Top title={old ? "This link has expired" : "Sign in to Plain UI"}>{old ? "A link works once, for 15 minutes." : who}</Top>
      <div className="grid gap-3">
        <Button size="lg" className="w-full" aria-disabled={state === "busy" || undefined} onClick={() => state !== "busy" && (old ? again() : press())}>
          {state === "busy" && <Spinner />}
          {old ? "Send a new link" : "Sign in"}
        </Button>
        <FieldError className="text-center">{error}</FieldError>
      </div>
      <TextButton className="mx-auto text-[13.5px]" onClick={onOther}>
        Use another email
      </TextButton>
    </div>
  );
}

/** The window of /signin: the form, the button for a link from an email, or that someone is being signed in. */
export function SignInWindow({ from, onOther, onDismiss, ...props }: { from: Arrival; open: boolean; onOpenChange: (open: boolean) => void; onDismiss: () => void; /** Someone wants to use another email than the one of the link. */ onOther: () => void }) {
  /* Nothing can be called off while someone is being signed in. */
  const busy = from.kind === "done";
  return (
    <JoinWindow {...props} onDismiss={busy ? () => {} : onDismiss} closeButton={!busy}>
      {from.kind === "done" ? (
        <div className="grid justify-items-center gap-5 py-6">
          <PlainMark small={false} className="size-10" />
          <Spinner label="Signing in" />
        </div>
      ) : from.kind === "email" ? (
        <FromEmail key={from.code} email={from.email} code={from.code} onOther={onOther} />
      ) : (
        <SignIn failed={from.failed} wish={from.wish} {...(from.wish.next?.startsWith("/account") && TO_ACCOUNT)} />
      )}
    </JoinWindow>
  );
}
