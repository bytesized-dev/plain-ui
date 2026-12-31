"use client";

/*
 * The window that takes a license key, and opens every Pro icon on this page with it. It loads when the
 * button is pressed.
 */
import { AskForm } from "@/components/site/account/email-form";
import { WindowContent } from "@/components/site/account/window-content";
import { useCloseOnLeave } from "@/components/site/leave";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { SITE_URL } from "@/lib/site";

import { tryKey } from "./unlock";

const LINK = "rounded-sm underline underline-offset-2 hover:text-ink focus-ring";

export function KeyWindow({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  useCloseOnLeave(open, onOpenChange);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <WindowContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Unlock every icon</DialogTitle>
          <DialogDescription>Paste the license key from your purchase. It stays in this browser, so you only do this once.</DialogDescription>
        </DialogHeader>
        <AskForm
          kind="key"
          label="License key"
          button="Unlock"
          onSend={async (key) => {
            const wrong = await tryKey(key);
            if (wrong) return wrong;
            toast.success("Every icon is unlocked");
            onOpenChange(false);
          }}
        />
        <p className="text-center text-[13px] text-ink-2">
          Your key is on{" "}
          {/* In full, because the account is at the site's own address. */}
          <a href={`${SITE_URL}/account`} className={LINK}>
            your account page
          </a>
          .
        </p>
      </WindowContent>
    </Dialog>
  );
}
