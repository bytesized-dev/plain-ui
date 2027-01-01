import type { Metadata } from "next";

import { AdminsOnly } from "@/components/parley/app/admins-only";
import { CheckoutPage } from "@/components/parley/app/paying";

export const metadata: Metadata = { title: "Check out" };

export default function Page() {
  return (
    <AdminsOnly>
      <CheckoutPage />
    </AdminsOnly>
  );
}
