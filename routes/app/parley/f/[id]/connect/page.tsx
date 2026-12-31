import type { Metadata } from "next";

import { ConnectPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Connect" };

export default function Page() {
  return <ConnectPage />;
}
