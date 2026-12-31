/* Working with an agent, and the short answers. */
import { DOCS_ORIGIN, ICONS_ORIGIN } from "@/lib/addresses";
import { RULES_SNIPPET } from "@/lib/agent";
import { COUNT } from "@/lib/catalog";
import { ICONS } from "@/lib/icons";
import { REPO_URL, SHARED_WITH_SHADCN } from "@/lib/install";
import { MCP_CLIENTS } from "@/lib/mcp-clients";
import { COMPONENT_URI, JSON_TOOLS, PROMPT, RESOURCES, TOOLS, TOOL_COUNT } from "@/lib/mcp-tools";
import { ON_SALE } from "@/lib/pricing";
import { SCREEN_COUNT } from "@/lib/screens";
import { MCP_URL, RELEASED, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

import type { Block, DocContent } from "./types";

const and = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

const AI_AGENTS: DocContent = {
  sections: [
    {
      id: "mcp",
      title: "Connect the MCP server",
      blocks: [
        `This is the one to set up if you use a coding agent. Plain UI's MCP server at \`${MCP_URL}\` lets the agent search the components, screens and icons, read their props and source, get the install command and read these docs. It has no key.`,
        { name: "terminal", lang: "bash", code: `claude mcp add --transport http plain ${MCP_URL}` },
        "That line is for Claude Code. [MCP server](/docs/mcp) has the setup for Grok Build (formerly Cursor), VS Code, Codex, Devin Desktop, Gemini CLI, Claude and ChatGPT, and the list of tools.",
      ],
    },
    {
      id: "buttons",
      title: "Open a part in a chat",
      blocks: [
        "Every free component, screen and icon has a Copy install command button, and a menu beside it for AI tools.",
        {
          list: [
            "Open in: Claude, ChatGPT, Grok Build, Gemini and v0. It copies a prompt and opens the tool. Gemini opens with an empty box, so paste the prompt. The prompt says what the part is, gives the install command and a usage example, lists the rules to keep, and links the docs, the markdown and the MCP server.",
            "Copy a prompt copies the same text, and Copy the code copies the code.",
            "Page as markdown and Registry JSON open those files in a new tab.",
          ],
        },
        "Every page of the docs and the design system has a Copy page button beside its title. Its menu shows the page as markdown, or opens it in Claude or ChatGPT.",
      ],
    },
    {
      id: "text",
      title: "Point an agent at a URL",
      blocks: [
        "An agent that can fetch a page needs no setup.",
        { sub: "The index", id: "index", blocks: [{ name: "terminal", lang: "bash", code: `curl ${SITE_URL}/llms.txt` }] },
        { sub: "All of the docs in one file", id: "full", blocks: [{ name: "terminal", lang: "bash", code: `curl ${SITE_URL}/llms-full.txt` }] },
        {
          sub: "One page of the docs, as markdown",
          id: "docs-markdown",
          blocks: ["Add `.md` to the address of a page of the docs or the design system.", { name: "terminal", lang: "bash", code: `curl ${DOCS_ORIGIN}/docs/installation.md\ncurl ${DOCS_ORIGIN}/design-system/colour.md` }],
        },
        {
          sub: "One part, as markdown",
          id: "part-markdown",
          blocks: [{ name: "terminal", lang: "bash", code: `curl ${SITE_URL}/components/dialog.md\ncurl ${SITE_URL}/screens/meadow-home-screen.md\ncurl ${ICONS_ORIGIN}/icons/bell.md` }],
        },
        { sub: "The registry item", id: "registry-item", blocks: [{ name: "terminal", lang: "bash", code: `curl ${SITE_URL}/r/dialog.json` }] },
        "The shadcn CLI has an MCP server too (`npx shadcn@latest mcp init`). It can install from any registry in `components.json`, Plain included, but it cannot read Plain's props, notes or rules.",
      ],
    },
    {
      id: "rules",
      title: "Give the agent the rules",
      blocks: [
        "An agent reaches for gradients and emoji unless you tell it not to. Paste this into `AGENTS.md`, `CLAUDE.md` or your editor's rules file. With the MCP server connected, the agent can also read the full rules with `get_design_rules`.",
        { name: "AGENTS.md", lang: "text", code: RULES_SNIPPET },
      ],
    },
    {
      id: "ask",
      title: "What to ask",
      blocks: [
        {
          list: [
            "Which Plain UI component should I use for a list of filters?",
            "Add the Plain UI dialog and select, then build a new project form with them.",
            "Build a settings page with Plain UI. Read its design rules first.",
          ],
        },
      ],
    },
  ],
};

const LIST_TOOLS = `curl -s ${MCP_URL} \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

const CLIENTS: Block[] = MCP_CLIENTS.map((client) => ({
  sub: client.label,
  id: client.id,
  blocks: [client.text, ...(client.link && client.link.href.startsWith("https:") ? [`[${client.link.label}](${client.link.href})`] : []), ...client.blocks.map((b) => ({ name: b.name, code: b.code, lang: "text" as const }))],
}));

const MCP: DocContent = {
  top: [{ demo: "address", md: [{ name: "MCP server", code: MCP_URL, lang: "text" }] }],
  sections: [
    {
      id: "about",
      title: "What it does",
      blocks: [
        `Plain UI has its own MCP server. Connect it once and your coding agent can search the ${COUNT} components, ${SCREEN_COUNT} screens and ${ICONS.length} icons, read the props and source of any of them, get the install command, and read the design rules before it lays out a screen. The agent stops guessing props, because it reads them.`,
        {
          list: [
            "One URL, over Streamable HTTP. There is nothing to install and nothing to run.",
            "No key and no sign-in.",
            "Read only. It returns what the site says about each part and in these docs, plus the setup steps, design rules and tokens. It cannot change anything in your project. Your agent runs the install command itself.",
            "It keeps no state, so every request stands alone.",
          ],
        },
      ],
    },
    {
      id: "connect",
      title: "Connect it",
      blocks: ["Pick your client. Each one needs the URL above and the name `plain`. Restart the agent afterwards, or reload its tools.", { demo: "clients", md: CLIENTS }],
    },
    {
      id: "ask",
      title: "What to ask",
      blocks: [
        {
          list: [
            "What does Plain UI have for picking a date range?",
            "Add the Plain UI data table and build an invoices list with it.",
            "Build a settings page with Plain UI. Follow its design rules.",
            "Which Plain UI component should I use to confirm a delete?",
            "Set up Plain UI in this project.",
          ],
        },
      ],
    },
    {
      id: "tools",
      title: `The ${TOOL_COUNT} tools`,
      blocks: [
        `Every tool answers in markdown. These ${JSON_TOOLS.length} also return JSON: ${and(JSON_TOOLS.map((name) => `\`${name}\``))}.`,
        {
          table: {
            head: ["Tool", "Arguments", "What comes back"],
            cols: ["25%", "27%", "48%"],
            mono: [0, 1],
            rows: TOOLS.map((t) => [t.name, t.args.length ? t.args.map(([name, type]) => `${name}: ${type}`).join("\n") : "none", t.description]),
          },
        },
      ],
    },
    {
      id: "resources",
      title: "Resources and a prompt",
      blocks: [
        "Clients that let you attach context by hand can read the same text as resources.",
        {
          table: {
            head: ["URI", "What it is"],
            cols: ["38%", "62%"],
            mono: [0],
            rows: [...RESOURCES.map((r) => [r.uri, r.description]), [COMPONENT_URI, `One component, with its props, usage, notes and source. The server lists all ${COUNT}.`]],
          },
        },
        `There is one prompt, \`${PROMPT.name}\`. It takes a \`task\` and walks the agent through the rules, the search, the component docs and the install, in that order. Clients that show prompts as slash commands list it there.`,
      ],
    },
    {
      id: "check",
      title: "Check the connection",
      blocks: [
        `Ask your agent which Plain tools it has. It should name the ${TOOL_COUNT} above. To test the server without an agent, call it with curl.`,
        { name: "terminal", lang: "bash", code: LIST_TOOLS },
        "The [MCP inspector](https://github.com/modelcontextprotocol/inspector) does the same with a screen. Start it, choose Streamable HTTP and paste the URL.",
        { name: "terminal", lang: "bash", code: "npx @modelcontextprotocol/inspector" },
      ],
    },
    {
      id: "text",
      title: "Without MCP",
      blocks: [
        "An agent that can fetch a URL can read the kit with no setup at all.",
        "[Using with AI agents](/docs/ai-agents) covers the addresses, the buttons on each page and the rules to paste into `AGENTS.md`.",
      ],
    },
    {
      id: "trouble",
      title: "If it does not connect",
      blocks: [
        {
          list: [
            "Use the transport called Streamable HTTP, or `http`. The server does not speak the older SSE transport.",
            "Leave authentication off. A client that insists on OAuth will fail, because there is nothing to sign in to.",
            "A client that only starts local servers needs a bridge. The Other tab above has the `mcp-remote` config.",
            "Opening the URL in a browser brings you to this page. That is expected. The server answers POST requests.",
          ],
        },
      ],
    },
  ],
};

const FAQ: DocContent = {
  sections: [
    {
      id: "setup",
      title: "Setting up",
      blocks: [
        {
          faq: [
            { q: "Do I need shadcn set up first?", a: "Yes. Plain UI installs through the shadcn CLI into a React project with Tailwind v4 and a components.json." },
            {
              q: "What happens to the shadcn components I already have?",
              a: `Plain replaces the ${SHARED_WITH_SHADCN.length} with the same file name, such as button, dialog and select, and the CLI asks before each one. Commit first, and read [the list and what differs](/docs/installation#existing).`,
            },
            { q: "How do I update?", a: "Run `add` again. With `--diff` it shows what a newer copy changes and writes nothing. [Updating](/docs/installation#updating) has the steps." },
            { q: "Will an update overwrite my edits?", a: "Only if you say yes: run `add` again and the CLI asks about each file that differs. With `--diff` it shows the changes and writes nothing." },
            ...(RELEASED ? [{ q: "Can I stay on one version?", a: "Yes. Point the registry at a release tag in place of the site. [Pin a release](/docs/installation#pin) has the line." }] : []),
            { q: "Which browsers?", a: "The current versions of Chrome, Safari, Firefox and Edge. Tailwind v4 needs them for cascade layers and color-mix()." },
          ],
        },
      ],
    },
    {
      id: "kit",
      title: "The kit",
      blocks: [
        {
          faq: [
            { q: "Why Radix?", a: "Radix handles focus, keyboard and screen reader behaviour for menus, dialogs, selects and tabs, so Plain only has to style them. Base UI does the same for the four parts Radix has no primitive for: combobox, autocomplete, number field and meter." },
            { q: "Why does a menu ignore my dark wrapper?", a: "Menus, selects, tooltips and dialogs render into body. Put `dark` and `data-density` on html when they should apply to the whole app." },
            { q: "Can I use my own colours?", a: "Yes. Set `--brand` for the accent, or any other token, as [Theming](/docs/theming) shows." },
            { q: "What is Plain Pro?", a: `Whole apps and more sets of screens, paid [once or yearly](/pricing). ${ON_SALE ? "The" : "It is not on sale yet, and the"} free kit works without it. [Free and Pro](/docs/pro) has the rest.` },
            { q: "Is there a Figma file?", a: "Not yet." },
          ],
        },
      ],
    },
    {
      id: "help",
      title: "Help and contributing",
      blocks: [
        {
          list: [
            `Report a bug or ask for a part in the [issues of the free kit](${REPO_URL}/issues). The components, screens and icons are made in [that repository](${REPO_URL}), and pull requests go there.`,
            `Report a security problem privately, from the [security tab](${REPO_URL}/security) of the same repository, not in an issue.`,
            `For anything else, write to [${SUPPORT_EMAIL}](mailto:${SUPPORT_EMAIL}).`,
          ],
        },
      ],
    },
  ],
};

export const AGENT_PAGES: Record<string, DocContent> = {
  "/docs/ai-agents": AI_AGENTS,
  "/docs/mcp": MCP,
  "/docs/faq": FAQ,
};
