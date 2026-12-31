import type { Metadata } from "next";

import { AdminsOnly } from "@/components/parley/app/admins-only";
import { ChangePlanPage } from "@/components/parley/app/change-plan-page";

export const metadata: Metadata = { title: "Change your plan" };

export default function Page() {
  return (
    <AdminsOnly>
      <ChangePlanPage />
    </AdminsOnly>
  );
}
