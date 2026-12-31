"use client";

/*
 * The card that sends every free icon by email, as one download, in the middle under the icons. The news
 * box is off until someone ticks it, and only then is the email kept. It loads after the page.
 */
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

import { MailIcon } from "@/components/icons/mail";
import { call } from "@/components/site/account/api";
import { AskForm } from "@/components/site/account/email-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function SendIcons({ free }: { free: number }) {
  const [news, setNews] = useState(false);
  const [sent, setSent] = useState("");
  /* The box starts with it again after "Use another email". */
  const [last, setLast] = useState("");
  const box = useId();
  const title = useId();
  const card = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  /* The part that was pressed goes with the old state, so the keyboard goes on from what came in its place. */
  const move = useRef(false);
  useEffect(() => {
    if (!move.current) return;
    move.current = false;
    /* Not from somewhere else on the page, which someone went to while the answer was on its way. */
    if (document.activeElement !== document.body && !card.current?.contains(document.activeElement)) return;
    (sent ? heading.current : card.current?.querySelector("input"))?.focus({ preventScroll: true });
  }, [sent]);

  async function send(email: string) {
    const answer = await call("send-icons", "POST", { email, news });
    if (!answer.ok) return answer.error;
    setLast(email);
    move.current = true;
    setSent(email);
  }

  function again() {
    move.current = true;
    setSent("");
  }

  return (
    /* What the keyboard goes to stays clear of the bars at the top and the bottom, as the icons do. */
    <section ref={card} aria-labelledby={title} className="mx-auto mt-10 grid w-full max-w-[480px] gap-5 rounded-3xl border border-line bg-surface px-5 py-7 text-center sm:px-8 pro:hidden print:hidden [&_:is(input,button,a)]:scroll-mt-32 [&_:is(input,button,a)]:scroll-mb-32">
      <div className="grid justify-items-center gap-1.5">
        <span className="mb-2 grid size-10 place-items-center rounded-full bg-fill">
          <MailIcon className="size-5" play="none" />
        </span>
        <h2 id={title} ref={heading} tabIndex={-1} className="rounded-sm text-[18px] font-semibold tracking-[-0.015em] focus-ring">
          {sent ? "Look in your inbox" : `Get all ${free} free icons`}
        </h2>
        <p className="text-[13.5px] text-ink-2 wrap-anywhere">{sent ? `We sent the icons to ${sent}. Look in spam too.` : "One download of SVG files, sent to your email."}</p>
      </div>
      {sent ? (
        <Button variant="secondary" size="md" onClick={again} className="justify-self-center rounded-pill">
          Use another email
        </Button>
      ) : (
        <>
          <div className="text-start">
            <AskForm row label="Email" button="Send me the icons" first={last} onSend={send}>
              <label htmlFor={box} className="flex items-center justify-center gap-2.5 text-[13.5px] text-ink-2">
                <Checkbox
                  id={box}
                  checked={news}
                  onCheckedChange={(to) => setNews(to === true)}
                />
                Also send me news about Plain UI
              </label>
            </AskForm>
          </div>
          <p className="text-[12.5px] text-ink-2">
            No account needed.{" "}
            <Link href="/privacy" className="rounded-sm underline underline-offset-2 hover:text-ink focus-ring">
              What we do with your email
            </Link>
          </p>
        </>
      )}
    </section>
  );
}
