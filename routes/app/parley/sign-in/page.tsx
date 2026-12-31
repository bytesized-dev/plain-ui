import type { Metadata } from "next";

import { SignInPage } from "@/components/parley/app/entry";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return <SignInPage />;
}
