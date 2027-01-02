import { Suspense } from "react";
import type { Metadata } from "next";
import { Addresses } from "@/components/site/addresses";
import { Grab } from "@/components/site/grab";
import { Measure } from "@/components/site/measure";
import { LoadFirst, LoadNear } from "@/components/site/near";
import { WHOLE_PAGES } from "@/lib/ahead";
import { addressScript } from "@/lib/addresses";
import { FOLD_SCRIPT } from "@/lib/folds";
import { KEYS_SCRIPT } from "@/lib/keys";
import { RAIL_SCRIPT } from "@/lib/rail";
import { LOOK_SCRIPT } from "@/lib/site-look";
import { MEMBER_SCRIPT } from "@/lib/member-script";
import { MOVED_SCRIPT } from "@/lib/moved-script";
import { SALE_SCRIPT } from "@/lib/sale";
import { MEASURE_KEY } from "@/lib/note";
import { IS_PREVIEW, SITE_URL } from "@/lib/site";
import { STEPS_SCRIPT } from "@/lib/steps-script";
import { STILL_SCRIPT } from "@/lib/still-script";
import { FONTS } from "./fonts";
import "./site.css";

/*
 * Every page inherits these. The title and the text of a shared link are the
 * page's own, and "./" is the page's own address, without its query.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Plain UI: a whole product for React", template: IS_PREVIEW ? "%s · Plain UI staging" : "%s · Plain UI" },
  description: "A whole product, screens and components for React, as code you own. The kit is free and installs with the shadcn CLI.",
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: "Plain UI", locale: "en", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-density="comfortable"
      className={`${FONTS} dark h-full`}
      style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <head>
        {/* Leaves the old address of the test site. Then it puts the saved look, who is signed in, and whether the sale is over, on <html> before the first paint, and keeps the page where it was after a reload. */}
        <script dangerouslySetInnerHTML={{ __html: `${MOVED_SCRIPT}${addressScript()};${STEPS_SCRIPT};${LOOK_SCRIPT};${FOLD_SCRIPT};${RAIL_SCRIPT};${MEMBER_SCRIPT};${SALE_SCRIPT};${KEYS_SCRIPT};${STILL_SCRIPT}` }} />
        {/* Sections fade in with script. Without it they are simply there. */}
        <noscript>
          {/* eslint-disable-next-line shadcn/no-inline-styles -- without scripts, what waits to be revealed is shown */}
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="min-h-full">
        {children}
        {/* They read the address. A page whose address is only known in the browser, as in the free forms app, waits for it. */}
        <Suspense>
          <LoadNear />
          <Addresses />
          {MEASURE_KEY && <Measure />}
          {WHOLE_PAGES && <LoadFirst />}
        </Suspense>
        {process.env.NODE_ENV === "development" && <Grab />}
      </body>
    </html>
  );
}
