/*
 * The search looks like the filters beside it (PILL in filter-row.tsx): a pill with a faint line and no fill, which
 * both change the same way when pointed at. The field above a list and the one in the bar at the top take their look from here.
 */
export const SEARCH_LOOK = "rounded-pill border-line bg-transparent text-[14px] hover:border-line-strong hover:bg-fill";

/** The same for the button in the bar, from the width where it shows as a field. Narrower, it is a round button like the ones beside it. */
export const SEARCH_LOOK_IN_BAR = {
  /** `field` of the search: a field on a wide window. */
  wide: "lg:bg-transparent lg:text-[14px] lg:shadow-none lg:hover:border-line-strong lg:hover:bg-fill",
  /** `field="full"`: a field on every window but a phone. */
  full: "sm:bg-transparent sm:text-[14px] sm:shadow-none sm:hover:border-line-strong sm:hover:bg-fill",
};
