import type { Metadata } from "next";

import { ACCOUNT_COLUMN } from "@/components/site/account/box";
import { Welcome } from "@/components/site/account/welcome";
import { PRO_PRODUCTS } from "@/lib/pro";

export const metadata: Metadata = { title: "You're in", description: "Your license key, right after paying." };

export default function WelcomePage() {
  return (
    <div className={ACCOUNT_COLUMN}>
      <Welcome product={{ name: `${PRO_PRODUCTS[0].name}-app`, title: PRO_PRODUCTS[0].title }} />
    </div>
  );
}
