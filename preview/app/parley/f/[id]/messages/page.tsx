import type { Metadata } from "next";

import { MessagesPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return <MessagesPage />;
}
