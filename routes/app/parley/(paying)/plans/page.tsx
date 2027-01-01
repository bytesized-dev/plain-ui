import type { Metadata } from "next";

import { AdminsOnly } from "@/components/parley/app/admins-only";
import { PlansPage } from "@/components/parley/app/paying";

export const metadata: Metadata = { title: "Plans" };

export default function Page() {
  return (
    <AdminsOnly>
      <PlansPage />
    </AdminsOnly>
  );
}
