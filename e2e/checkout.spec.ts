import type { Page } from "@playwright/test";

import { SCREENS } from "@/lib/screens";

import { touched } from "./changed";
import { on, walk } from "./person";
import { open } from "./test";

/* The way through the checkouts and the budget, from the first page to what was paid or changed, on their sample data. */
const start = (page: Page, name: string) => open(page, `/view/${name}-screen`);

walk(
  {
    "glacier: a sound app, bought once": async (page, { press, type, pick }) => {
      const { button, box, select, title, says } = on(page);
      await start(page, "glacier-checkout");
      await type(box("Email"), "ada@plainui.dev");
      await pick(select("Your computer"), /./);
      await type(box("Name on the card"), "Ada Park");
      await type(box("Postcode"), "3000");
      await press(button("Pay $97.90"));
      await says("Your card was declined");
      await press(button("Pay $97.90"));
      await title(/thank|yours/i);
    },
  
    "stitch: a bag of clothes to a parcel": async (page, { press, type, choose }, by) => {
      const { button, box, radio, title, says } = on(page);
      await start(page, "stitch-checkout");
      if (by === "phone") await press(button("Your bag, 4 things $244"));
      await press(button("Remove Ribbed hat"));
      await type(box("Email"), "ada@plainui.dev");
      await press(button("Continue"));
      await type(box("Full name"), "Ada Park");
      await type(box("Address"), "12 Harbour Street");
      await type(box("Postcode"), "97201");
      await type(box("City"), "Portland");
      await press(button("Continue"));
      await choose(radio(/^Wednesday, December 30/));
      await press(button("Continue"));
      await press(button("Continue"));
      await press(button("Place the order, $211.68"));
      await says("Your card was declined");
      await press(button("Place the order, $211.68"));
      await title("Your order is placed");
    },
  
    "dusk: a payment that was taken twice, and the categories": async (page, { press }) => {
      const { button, check, says } = on(page);
      await start(page, "dusk-budget");
      await press(button("Leave one out"));
      await press(button(/^Transactions/));
      await press(check("Reviewed: Marlow Market, −$112.40"), "Space");
      await says("Left out");
    },
  },
  SCREENS.some(({ name, category }) => (category === "billing" || category === "money") && touched(`/view/${name}`)),
);
