import type { Metadata } from "next";

import { OpenFormPage } from "@/components/parley/app/open";

/*
 * With a server of your own, write `generateMetadata` here: read the form by its slug,
 * and give what `cardOf` in lib/form-share.ts answers as the title, the description and
 * the picture (openGraph). A drawing, such as "art:hills", has to become an image first. `listed: false` is robots { index: false }.
 */
export const metadata: Metadata = { title: "Form", robots: { index: false } };

export default function Page() {
  return <OpenFormPage />;
}
