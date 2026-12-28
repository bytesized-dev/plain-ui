import { CATEGORIES, byCategory } from "@/lib/catalog";
import { FREE_PRODUCTS } from "@/lib/free-products";
import { ICONS } from "@/lib/icons";
import { productParts } from "@/lib/product";
import { SCREEN_CATEGORIES, screensIn } from "@/lib/screens";

import { Links, Page } from "../parts/page";

export default function Home() {
  return (
    <Page title="Plain UI" text="Every component, screen, product and icon of the kit, to try while you work on it.">
      {CATEGORIES.map(({ id, label }) => (
        <Links key={id} title={label} items={byCategory(id).map(({ name, title }) => ({ href: `/components/${name}`, label: title }))} />
      ))}
      {SCREEN_CATEGORIES.map(({ id, label }) => (
        <Links key={id} title={`${label} screens`} items={screensIn(id).map(({ name, title }) => ({ href: `/view/${name}`, label: title }))} />
      ))}
      {FREE_PRODUCTS.map((product) => (
        <Links key={product.name} title={product.title} items={[{ href: product.href, label: "Open the app" }, ...productParts(product).map(({ name, title }) => ({ href: `/parts/${name}`, label: title }))]} />
      ))}
      <Links title="Icons" items={[{ href: "/icons", label: `All ${ICONS.length} icons` }]} />
    </Page>
  );
}
