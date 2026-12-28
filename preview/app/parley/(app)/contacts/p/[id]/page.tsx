import type { Metadata } from "next";

import { PersonPage } from "@/components/parley/app/person-page";

export const metadata: Metadata = { title: "Person" };

export default function Page() {
  return <PersonPage />;
}
