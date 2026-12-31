"use client";

import { Demo } from "@/components/docs/demos";
import { Example } from "@/components/docs/example";

/** The live demo of a component, or one of its examples. In a file of its own, so the view of a screen does not bring the list of all of them. */
export default function ItemDemo({ name, example }: { name: string; example?: string }) {
  return example ? <Example component={name} id={example} /> : <Demo name={name} />;
}
