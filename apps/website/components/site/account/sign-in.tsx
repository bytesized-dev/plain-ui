"use client";

import { useState } from "react";
import Link from "next/link";

import { OrDivider, ProviderButtons } from "@/components/blocks/provider-buttons";
import { PlainMark } from "@/components/blocks/plain-mark";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

import { arrive, call, keepWish, type Wish } from "./api";
import { LINK } from "./box";
import { AskForm } from "./email-form";
import { keepFace } from "./face";
import { VerifyCode } from "./verify-code";

export const enter = async (email: string, otp: string) => {
  const answer = await call("auth/sign-in/email-otp", "POST", { email, otp });
  /* The picture of someone who was here before. */
  if (answer.ok) keepFace(null);
  return answer;
};
export const sendCode = async (email: string) => {
  const answer = await call("code", "POST", { email });
  if (!answer.ok) return answer.error;
};
/** Ours are written for people. Better Auth's are not. */
const codeError = (status: number, error: string) => (status === 429 || status === 0 || status >= 500 ? error : status === 403 ? "Too many wrong codes. Send a new one." : "That code isn't right. Look at the newest email.");

export const Top = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="grid justify-items-center gap-2 text-center">
    <PlainMark small={false} className="mb-3 size-10" />
    <h1 className="text-[24px] leading-snug font-semibold tracking-[-0.02em]">{title}</h1>
    <p className="text-[15px] text-balance text-ink-2">{children}</p>
  </div>
);

export type Failed = "cancelled" | "failed";

/** Joining and signing in are the same thing: Google, or a code in an email. */
export function SignIn({ title = "Sign in or join free", text = "New here? This makes your free account. The free kit never needs one.", wish = {}, failed }: { title?: string; text?: string; wish?: Wish; /** Google sent someone back without signing in, or they cancelled there. */ failed?: Failed }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [news, setNews] = useState(false);
  const [away, setAway] = useState(false);

  async function google() {
    keepWish({ ...wish, news });
    const answer = await call<{ url?: string }>("auth/sign-in/social", "POST", { provider: "google", callbackURL: "/signin?done", errorCallbackURL: "/signin?google=failed" });
    if (!answer.ok || !answer.data.url) return "We can't reach Google now. Try again, or use your email.";
    /* Someone else can come back from there. */
    keepFace(null);
    window.location.assign(answer.data.url);
  }

  if (sentTo)
    return (
      <div className="grid gap-5">
        <VerifyCode
          bare
          autoFocus
          email={sentTo}
          onVerify={async (code) => {
            const answer = await enter(sentTo, code);
            if (!answer.ok) return codeError(answer.status, answer.error);
            void arrive();
          }}
          onResend={() => sendCode(sentTo)}
          onChangeEmail={() => setSentTo(null)}
        />
        <p className="text-center text-[13px] text-balance text-ink-2">Or use the button in the same email. Both work once, for 15 minutes.</p>
      </div>
    );

  return (
    <div className="grid gap-7">
      <Top title={title}>{text}</Top>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <ProviderButtons providers={["google"]} buttonClassName="h-10" onProvider={google} onPendingChange={setAway} />
          {failed && !away && <FieldError className="text-center">{failed === "cancelled" ? "You cancelled at Google. Try again, or use your email." : "Google didn't sign you in. Try again, or use your email."}</FieldError>}
        </div>
        <OrDivider />
        <AskForm
          label="Email"
          button="Continue with email"
          disabled={away}
          onSend={async (email) => {
            const wrong = await sendCode(email);
            if (wrong) return wrong;
            keepWish({ ...wish, news });
            setSentTo(email);
          }}
        >
          <label className="flex items-center gap-2.5 py-0.5 text-[14px]">
            <Checkbox checked={news} onCheckedChange={(on) => setNews(on === true)} />
            Email me what&apos;s new
          </label>
        </AskForm>
      </div>
      <p className="text-center text-[13px] leading-relaxed text-ink-2">
        <Link href="/privacy" className={cn(LINK, "text-ink-2")}>
          What we keep about you
        </Link>
      </p>
    </div>
  );
}
