import type { Metadata } from "next";

import { ContactFieldsPage } from "@/components/parley/app/contact-fields-page";

export const metadata: Metadata = { title: "Contact fields" };

export default function Page() {
  return <ContactFieldsPage />;
}
