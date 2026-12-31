import { PRO_COMPONENTS } from "@/lib/pro";

const NAMES = PRO_COMPONENTS.map(({ name }) => name);

/** For the MCP server, which only has to know the names. The Worker gets them finished, without the rest of the catalogue (scripts/cloudflare.ts). */
export const isProComponent = (name: string) => NAMES.includes(name);
