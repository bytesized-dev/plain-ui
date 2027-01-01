import type { Metadata } from "next";

import { ContactImportPage } from "@/components/parley/app/contact-import-page";

export const metadata: Metadata = { title: "Bring in people" };

export default function Page() {
  return <ContactImportPage />;
}
