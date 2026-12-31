import type { Metadata } from "next";

import { LEGAL_LINK, LegalPage, MIT_LICENSE, SupportLink } from "@/components/site/legal-page";
import rules from "@/content/pro/license.json";
import { ON_SALE } from "@/lib/pricing";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "License", description: "What you may do with the code of Plain Pro, for yourself and for clients." };

/** The text with the address to write to as a link. */
function withLink(text: string) {
  const [before, after] = text.split(SUPPORT_EMAIL);
  if (after === undefined) return text;
  return (
    <>
      {before}
      <SupportLink />
      {after}
    </>
  );
}

/** The license of Plain Pro. Its text comes from Plain Pro with `pnpm pro:sync`, so it is the one buyers get with the code. */
export default function LicensePage() {
  return (
    <LegalPage
      title="License"
      line="Build any app with Plain Pro. Don't pass on its code."
      parts={[
        ...(ON_SALE ? [] : [["Not on sale yet", "This is a draft. The license you get is the one shown here when you buy."] as [string, string]]),
        [
          "The free kit",
          <>
            It has the{" "}
            <a href={MIT_LICENSE} className={LEGAL_LINK}>
              MIT license
            </a>
            . The rules below are for Pro.
          </>,
        ],
        ...rules.map(([title, text]): [string, React.ReactNode] => [title, withLink(text)]),
      ]}
    />
  );
}
