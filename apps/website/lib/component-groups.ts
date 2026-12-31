/*
 * The three kinds of components there are, in the order they stand on /components, in its search and in the sidebar.
 * Each is a part of the address, as /components#animated. So is what is in one: a category of the kit, or a product.
 */
export const COMPONENT_GROUPS = [
  { id: "plain-ui", label: "Plain UI" },
  { id: "animated", label: "Animated" },
  { id: "products", label: "From products" },
] as const;
export type ComponentGroup = (typeof COMPONENT_GROUPS)[number]["id"];

/* Every product has these, and they come first and in this order. So the same part of two products is easy to compare. */
const FIRST = ["Button", "Chips", "Choice", "Choices", "Tabs", "Segment", "Segmented", "Field", "Fields", "Search field", "Select", "Code input", "Menu", "More menu", "Dialog", "Form dialog", "Dialog with a form", "Form in a dialog", "Table", "Row", "Rows", "Notice", "Tag", "Stat", "Bars", "Meter"];
const placeOf = (title: string) => (FIRST.indexOf(title) + FIRST.length + 1) % (FIRST.length + 1);

export const inPartOrder = <T extends { title: string }>(parts: readonly T[]) => parts.toSorted((a, b) => placeOf(a.title) - placeOf(b.title));
