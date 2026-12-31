import { PreviewLink } from "@/components/site/preview-link";
import { ProductIcon } from "@/components/site/product-icon";
import { findProduct } from "@/lib/pro";
import { inApp } from "@/lib/pro-live";
import { PRODUCT_CARDS } from "@/lib/showcase";

import { Desk } from "./desk";

/** Every app of Pro on one desk, as on a computer. A press opens it as it runs, for someone who wants to be sure first. */
export function TryFirst() {
  return (
    <Desk name="Plain Pro" data-tone={4} data-size="icons">
      <ul role="list" className="sl-launch">
        {PRODUCT_CARDS.filter(({ pro }) => pro).map((one) => (
          <li key={one.slug}>
            <PreviewLink slug={one.slug} live={inApp(findProduct(one.slug)!.href)} className="focus-ring">
              <ProductIcon slug={one.slug} />
              {one.title}
              <span className="sr-only">, live in a new tab</span>
            </PreviewLink>
          </li>
        ))}
      </ul>
    </Desk>
  );
}
