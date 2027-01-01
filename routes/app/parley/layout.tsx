import type { Metadata } from "next";
import { Suspense } from "react";

import { APPEARANCE_SCRIPT } from "@/components/parley/app/appearance-script";
import { ParleyRoot } from "@/components/parley/app/gate";

export const metadata: Metadata = {
  title: { default: "Plain UI", template: "%s · Plain UI" },
  description: "Forms and surveys that people finish.",
};

/* The pages read who is signed in from the browser, so they fill in after the first paint. */
export default function ParleyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      <ParleyRoot>
        <Suspense>{children}</Suspense>
      </ParleyRoot>
    </>
  );
}
