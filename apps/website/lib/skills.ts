/*
 * The skills of Plain Pro: files that teach a coding agent. All of them are paid, so this
 * repository has their names and our own words about them, never a line of what is in them.
 */
export type Skill = { id: string; title: string; /** One line for the page. */ text: string; /** What the agent does with it, in our words. */ does: string[]; /** When the agent reads it. */ when: string; /** Search words of its own. */ words: string };

export const SKILLS: Skill[] = [
  {
    id: "kill-ai-slop",
    title: "Kill AI slop",
    text: "Replaces the generic look with your product.",
    does: ["Looks at a picture of your page before it reads the code.", "Finds the usual signs: three equal cards, tinted boxes, a label over every heading.", "Puts something in their place that only your product has.", "Keeps every action, field and link that works."],
    when: "On a new page, on one that looks like a template, and before you show a page to customers.",
    words: "generic template gradient emoji clean fix redesign",
  },
  {
    id: "design-rules",
    title: "Design rules",
    text: "Decides before it codes, then checks its page in pictures.",
    does: ["Decides what people should see first, before any code.", "Brings numbers for type, space, colour and depth.", "Keeps the look your project already has.", "Looks at its own work in pictures, and improves it."],
    when: "Before it writes or changes anything that people see.",
    words: "spacing type colour color layout consistent style premium modern clean",
  },
  {
    id: "build-a-screen",
    title: "Build a screen",
    text: "Loading, empty, failed and saving included.",
    does: ["Lists every state and action before the code.", "Tells apart loading, empty, filtered and failed.", "Keeps what someone typed when a save fails, and says why.", "Moves the focus with the person, on a phone too."],
    when: "For a new page, form or flow, and for one that only works when all goes well.",
    words: "page create new loading empty error state",
  },
  {
    id: "test-like-a-real-user",
    title: "Test like a real user",
    text: "Tries it by keyboard, on a phone, in light and dark.",
    does: ["Walks through the page with the Tab key, on a phone and a computer, in light and dark.", "Presses the main buttons twice and fast.", "Lets a call fail, or take three seconds.", "Reports what is broken, what works and what it did not test."],
    when: "After each change that people see, before it says that the work is done.",
    words: "testing check browser accessibility mobile",
  },
];

/**
 * What we measured with the first version of the skills: three requests to two Claude models, without the skills and with them.
 * Every number is from that test. The keyboard was tried on four of the six pages.
 */
export const RESULTS: { title: string; without: number; with: number; of: number }[] = [
  { title: "Keep your place by keyboard", without: 0, with: 4, of: 4 },
  { title: "Work in dark mode", without: 3, with: 6, of: 6 },
  { title: "Have text you can read", without: 4, with: 6, of: 6 },
  { title: "Fit a phone", without: 5, with: 6, of: 6 },
];
