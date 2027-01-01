import type { Metadata } from "next";

import { AdminsOnly } from "@/components/parley/app/admins-only";
import { CancelPlanPage } from "@/components/parley/app/cancel-plan-page";

export const metadata: Metadata = { title: "Cancel the plan" };

export default function Page() {
  return (
    <AdminsOnly>
      <CancelPlanPage />
    </AdminsOnly>
  );
}
