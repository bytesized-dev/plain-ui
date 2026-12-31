import { warm, type LiveItem } from "@/components/site/live-frames";

/** Any gradient of Pro runs at this one address of the live demos (pro-live.tsx). This site never has the code of its surface. */
export const PRO_GRADIENT: LiveItem = { live: "/view/pro-gradient", pro: true };

/** Before a card is pressed. What the panel has to know comes ahead too, so it is whole when it opens. */
export const warmGradient = () => warm(PRO_GRADIENT, ({ gradients }) => gradients && void import("./editor").then(({ learn }) => learn(gradients)));
