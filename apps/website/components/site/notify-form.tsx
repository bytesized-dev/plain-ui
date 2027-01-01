"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { PlainMark } from "@/components/blocks/plain-mark";
import { JOIN_LIST, LEAVE_LIST } from "@/lib/accounts";

import { call } from "./account/api";
import { LINK, TextButton } from "./account/box";
import { AskForm } from "./account/email-form";
import { HomeLink } from "./home-link";

const ROW = "flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px]";
const send = <T,>(address: string, body: unknown) => call<T>(address.slice("/api/".length), "POST", body);

function Frame({ title, line, done, children }: { title: string; line: string; done: boolean; children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  /* The form is gone, so a screen reader and the keyboard go on from the answer. */
  useEffect(() => {
    if (done) heading.current?.focus();
  }, [done]);
  return (
    <div className="grid gap-7">
      <div className="grid justify-items-center gap-2 text-center">
        <PlainMark small={false} className="mb-3 size-10" />
        <h1 ref={heading} tabIndex={done ? -1 : undefined} className="text-[24px] leading-snug font-semibold tracking-[-0.02em] outline-none">
          {title}
        </h1>
        <p className="text-[15px] text-balance wrap-anywhere text-ink-2">{line}</p>
      </div>
      {children}
    </div>
  );
}

/** Puts an email on the list of people who hear about Pro. The live site answers (lib/email-list.ts). */
export function NotifyForm() {
  const [done, setDone] = useState<{ email: string; again: boolean } | null>(null);
  const trap = useRef<HTMLInputElement>(null);

  async function join(email: string) {
    const answer = await send<{ joined: boolean }>(JOIN_LIST, { email, website: trap.current?.value });
    if (!answer.ok) return answer.error;
    setDone({ email, again: !answer.data.joined });
  }

  if (done)
    return (
      <Frame done title={done.again ? "You're already on the list" : "You're on the list"} line={`We'll write to ${done.email} when you can buy Pro.`}>
        <p className={ROW}>
          <TextButton onClick={() => setDone(null)}>Add another email</TextButton>
          <Link href="/notify/leave" className={LINK}>
            Leave the list
          </Link>
        </p>
      </Frame>
    );
  return (
    <Frame done={false} title="Hear when Pro is on sale" line="We only write about Plain UI.">
      <AskForm label="Email" button="Get notified" onSend={join}>
        {/* People never see it. A program that fills in everything does, and is then not added. */}
        <div className="sr-only" aria-hidden>
          <label>
            Leave this empty <input ref={trap} name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </AskForm>
      <p className={ROW}>
        <Link href="/pricing" className={LINK}>
          See the prices
        </Link>
        <Link href="/privacy" className={LINK}>
          Privacy
        </Link>
      </p>
    </Frame>
  );
}

/** Takes an email off that list. */
export function LeaveForm() {
  const [left, setLeft] = useState("");

  async function leave(email: string) {
    const answer = await send(LEAVE_LIST, { email });
    if (!answer.ok) return answer.error;
    setLeft(email);
  }

  if (left)
    return (
      <Frame done title="You left the list" line={`We don't keep ${left} any more.`}>
        <p className={ROW}>
          <HomeLink className={LINK}>
            Back to Plain UI
          </HomeLink>
        </p>
      </Frame>
    );
  return (
    <Frame done={false} title="Leave the list" line="We delete your email at once.">
      <AskForm label="Your email" button="Leave the list" onSend={leave} />
    </Frame>
  );
}
