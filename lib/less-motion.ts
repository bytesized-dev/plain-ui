const LESS = "(prefers-reduced-motion: reduce)"

/** Someone asked their computer for less motion. Ask when something is about to move, never while drawing the page. */
export const lessMotion = () => window.matchMedia(LESS).matches
