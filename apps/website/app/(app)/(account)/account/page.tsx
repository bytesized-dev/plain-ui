import type { Metadata } from "next";

import { Account } from "@/components/site/account/account";
import { ACCOUNT_COLUMN } from "@/components/site/account/box";
import { installCommand } from "@/lib/agent";
import { PRO_PRODUCTS } from "@/lib/pro";
import { PRODUCT_CARDS } from "@/lib/showcase";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Your account", description: "Your saved items, your license key and your settings." };

/* What was added last, for "What's new". */
const LATEST = [...PRODUCT_CARDS].sort((a, b) => Date.parse(b.added) - Date.parse(a.added)).map(({ href, title, line, added, logo }) => ({ href, title, line, added, logo }));

export default function AccountPage() {
  return (
    <div className={ACCOUNT_COLUMN}>
      <Account
        products={PRO_PRODUCTS.map(({ name, title }) => ({ name: `${name}-app`, title }))}
        latest={LATEST}
        downloads={{ icons: "/downloads/plain-icons.zip", install: installCommand(["button"]), mcp: `${SITE_URL}/mcp` }}
      />
    </div>
  );
}
