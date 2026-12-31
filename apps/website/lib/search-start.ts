/* What the search shows before anyone types, by address. */
export type Start = { label: string; look: "cards" | "guides"; hrefs: string[] };
/* A free one first, then what else there is. Four, so they are one row. */
export const START: Start = { label: "Good places to start", look: "cards", hrefs: ["/screens/auth", "/screens/onboarding", "/products/ai-assistant-app", "/components/calendar"] };
/* And the search of the docs. */
export const DOCS_START: Start = { label: "Guides", look: "guides", hrefs: ["installation", "theming", "first-page", "dark-mode", "components", "mcp"].map((name) => `/docs/${name}`) };
