"use client";

import { useCloseOnLeave } from "@/components/site/leave";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";

import { SignIn } from "./sign-in";
import type { Join } from "./who";
import { WindowContent } from "./window-content";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Someone closes it themselves, and doesn't leave the page. Without it that is `onOpenChange` too. */
  onDismiss?: () => void;
  closeButton?: boolean;
  what?: Join;
  /** In place of the form to join. */
  children?: React.ReactNode;
};

/** Joining and signing in, over the page someone is on. There is no page for it: /signin shows the library with this over it (sign-in-arrival.tsx). */
export function JoinWindow({ open, onOpenChange, onDismiss, closeButton, what = {}, children }: Props) {
  useCloseOnLeave(open, onOpenChange);
  return (
    <Dialog open={open} onOpenChange={(to) => (!to && onDismiss ? onDismiss() : onOpenChange(to))}>
      <WindowContent showCloseButton={closeButton} className="p-7 sm:max-w-[420px] sm:p-9">
        <DialogTitle className="sr-only">Join or sign in</DialogTitle>
        <DialogDescription className="sr-only">With Google, or with a code in an email.</DialogDescription>
        {children ?? <SignIn title={what.title} text={what.text} wish={what.wish} />}
      </WindowContent>
    </Dialog>
  );
}
