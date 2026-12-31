import type { Metadata } from "next";

import { GradientList } from "@/components/site/gradients/list";
import { CollectionPage } from "@/components/site/page-top";
import { FREE_GRADIENTS, GRADIENT_COUNT, PRO_GRADIENTS } from "@/lib/gradients";

export const metadata: Metadata = {
  title: "Gradients",
  description: `${GRADIENT_COUNT} gradient backgrounds for React, still or slowly moving. ${FREE_GRADIENTS.length} are free, with ribbed glass, grain and dither. Change the colours, then copy the code or save a PNG.`,
};

export default function GradientsPage() {
  return (
    <CollectionPage title="Gradients" text={`${GRADIENT_COUNT} backgrounds for React. ${FREE_GRADIENTS.length} are free, the other ${PRO_GRADIENTS.length} come with Pro.`}>
      <GradientList />
    </CollectionPage>
  );
}
