/*
 * The skills of Plain Pro: files that teach a coding agent. All of them are paid, so this
 * repository has their names and our own words about them, never a line of what is in them.
 */
export type Skill = { id: string; title: string; /** One line for the page. */ text: string; /** What the agent does with it, in our words. */ does: string[]; /** When the agent reads it. */ when: string; /** Search words of its own. */ words: string };

export const SKILLS: Skill[] = [
  {
    id: "design-system",
    title: "Design system",
    text: "Gives your product a look of its own first.",
    does: ["Asks what your product is about, before it picks a colour or a font.", "Writes the fonts, colours, corners and depth of your project, for light and dark.", "Leaves a file with the look, so every later page follows it.", "Keeps the look your project already has."],
    when: "At the start of a new app or site, and when a project looks like a template.",
    words: "theme brand colour color fonts typography tokens dark mode style premium design rules",
  },
  {
    id: "app-screens",
    title: "App screens",
    text: "Builds a page of your app around its one job.",
    does: ["Chooses how the page stands, instead of a rail with white cards.", "Starts from finished pages, not from an empty file.", "Brings loading, empty, failed and saving with it.", "Uses true sums, times and names in the samples."],
    when: "For a dashboard, a list, settings, a form or a flow inside an app.",
    words: "dashboard page settings form onboarding loading empty error state build a screen",
  },
  {
    id: "landing-page",
    title: "Landing page",
    text: "Sells your product with the app itself.",
    does: ["Finds the one promise a visitor can check.", "Shows the real app at work in the first window.", "Gives the second half as much care as the first.", "Never makes up a customer, a quote or a number."],
    when: "For a landing page, a home page or a launch page.",
    words: "marketing website hero pricing launch home page",
  },
  {
    id: "pictures",
    title: "Pictures",
    text: "Puts a real photo where a drawing stood.",
    does: ["Decides whether a place needs a picture at all.", "Finds photos you may use, and writes down where they come from.", "Cuts each one for a computer and for a phone.", "Makes the picture of a shared link and the icon of the tab."],
    when: "When a page needs a photo, or has a gradient or a drawing in its place.",
    words: "photo image avatar cover favicon og image screenshot illustration",
  },
  {
    id: "motion",
    title: "Motion",
    text: "Moves one thing at a time, for a reason.",
    does: ["Gives menus, dialogs, rows and numbers exact times and curves.", "Lets one part of a landing page play by itself.", "Keeps a page still for people who ask for less motion.", "Takes out movement that explains nothing."],
    when: "When an app feels stiff or jumpy, and when you ask for an animation.",
    words: "animation transition micro interactions easing hover",
  },
  {
    id: "design-review",
    title: "Design review",
    text: "Finds what looks like AI made it.",
    does: ["Looks at pictures of your page before it reads the code.", "Measures words nobody can read, squashed text, soft photos and half empty parts.", "Finds the usual signs: equal boxes, a label over every heading.", "Fixes what holds the page back most, and looks again."],
    when: "At the end of every new page, and before you show one to customers.",
    words: "kill ai slop generic template gradient emoji clean fix redesign critique polish",
  },
  {
    id: "test-like-a-real-user",
    title: "Test like a real user",
    text: "Tries it by keyboard, on a phone, in light and dark.",
    does: ["Walks through the page with the Tab key, on a phone and a computer, in light and dark.", "Presses the main buttons twice and fast.", "Lets a call fail, or take three seconds.", "Reports what is broken, what works and what it did not test."],
    when: "After each change that people see, before it says that the work is done.",
    words: "testing check browser accessibility mobile",
  },
  {
    id: "design-memory",
    title: "Design memory",
    text: "Remembers each thing you correct.",
    does: ["Writes your corrections into a file in your project.", "Reads them before it builds the next page.", "Checks its page against them by itself.", "Tells you when newer skills are out, and keeps your notes."],
    when: "Each time you correct, refuse or like something about a design.",
    words: "learn learning notes preferences feedback memory self improving",
  },
];

/** How many there are, as a word that begins a title. */
export const SKILLS_IN_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][SKILLS.length];

/**
 * What we measured: the same requests to Claude Sonnet 5.6, without the skills and with them, one page for each.
 * Two judges, each a new AI agent, gave a number from 0 to 10 for pictures, and did not know which was which. These are the averages of the two.
 */
export const RESULTS: { title: string; without: number; with: number }[] = [
  { title: "Shop counter", without: 7, with: 9 },
  { title: "Settings", without: 5.5, with: 8.5 },
  { title: "Onboarding", without: 6.5, with: 8.5 },
  { title: "Energy report", without: 7.5, with: 8.5 },
  { title: "Dashboard", without: 6.8, with: 8.3 },
  { title: "Landing page, holiday homes", without: 7, with: 8.3 },
  { title: "Landing page, dentists", without: 6.3, with: 7.5 },
  { title: "Landing page, shared inbox", without: 6.5, with: 7.5 },
];
