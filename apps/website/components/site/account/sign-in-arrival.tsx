"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { MEMBER_HOME } from "@/lib/accounts";
import { later } from "@/lib/later";

import { arrive, ownPage, readWish } from "./api";
import type { Arrival } from "./sign-in-window";
import { accountOnce, whoNow } from "./who";

const SignInWindow = later(() => import("./sign-in-window").then((m) => m.SignInWindow));

function readAddress(): Arrival {
  const { search, hash } = window.location;
  const query = new URLSearchParams(search);
  const link = new URLSearchParams(hash.slice(1));
  const [email, code] = [link.get("email"), link.get("code")];
  if (email && code) return { kind: "email", email, code };
  if (query.has("done")) return { kind: "done" };
  /* After Google said no, what someone came for still counts. */
  const failed = query.has("google") ? (query.get("error") === "access_denied" ? "cancelled" : "failed") : undefined;
  /* An address can ask to save an icon and nothing else: it is what the address of the icons sends along. */
  const save = /^icons\/[a-z0-9-]+$/.exec(query.get("save") ?? "")?.[0];
  return { kind: "form", failed, wish: failed ? readWish() : { next: ownPage(query.get("next")), save } };
}

/**
 * What /signin adds to the library it shows: the window to join, for the links in emails, for the way back from Google and for
 * a page that is only for who is signed in. What is in the window depends on who sent someone here. Closing it leaves them in the library.
 */
export function SignInArrival() {
  const router = useRouter();
  const [from, setFrom] = useState<Arrival | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    /* Someone can leave before the account has answered. Then they stay where they went. */
    let left = false;
    /* Closing leads there, and then it is here already. */
    router.prefetch(MEMBER_HOME);
    const show = (arrival: Arrival) => {
      setFrom(arrival);
      setOpen(true);
    };
    const read = () => {
      const arrival = readAddress();
      /* Someone who is signed in has no use for the form. The account is asked first, so an old cookie can't send them round in circles. */
      if (arrival.kind === "form" && !arrival.failed && !arrival.wish.save && whoNow() !== "visitor") {
        void accountOnce().then((account) => {
          if (left) return;
          if (account) window.location.replace(arrival.wish.next || "/account");
          else show(arrival);
        });
        return;
      }
      show(arrival);
      if (arrival.kind === "done") void arrive();
    };
    read();
    /* A second email, opened in the tab that is here already. */
    const onHash = () => window.location.hash.includes("code=") && read();
    window.addEventListener("hashchange", onHash);
    return () => {
      left = true;
      window.removeEventListener("hashchange", onHash);
    };
  }, [router]);

  if (!from) return null;
  const dismiss = () => {
    setOpen(false);
    /* In place of this address, so Back doesn't open the window again. */
    router.replace(MEMBER_HOME);
  };
  return <SignInWindow from={from} open={open} onOpenChange={setOpen} onDismiss={dismiss} onOther={() => setFrom({ kind: "form", wish: readWish() })} />;
}
