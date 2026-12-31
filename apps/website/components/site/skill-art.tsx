import { SKILLS } from "@/lib/skills";

import { Compare } from "./compare";

/*
 * What each skill is for: one request from our own test, built by the same agent without the skills and with all of them.
 * They are pictures of the real pages. Never swap in a drawing, or a page that was touched up by hand.
 */
const ALT: Record<string, [without: string, withSkills: string]> = {
  "design-system": ["The dashboard of a coffee roaster on cream, with a dark rail and white cards.", "The same request with the skills. Every roast of the day is a curve on a deep blue ground, and the one in the drum is lit."],
  "app-screens": ["The settings of a swim school: a rail, a second menu and cards full of fields.", "The same request with the skills. The rule for cancelling is a rope to drag, with last month's cancellations on it."],
  "landing-page": ["A landing page for holiday homes in dark green, with a calendar half over its edge.", "The same request with the skills. A real house fills the window, and the changeover of the day stands in front of it."],
  pictures: ["The start of a running app, with a chart in a dark panel where a photo belongs.", "The same request with the skills. Three runners against a blue morning sky fill half of the window."],
  motion: ["A landing page for dentists in green and lime, with four tabs that show a visit.", "The same request with the skills. A patient books on the left, and the front desk on the right follows by itself."],
  "design-review": ["A landing page for a shared inbox in dark green, with a small inbox low on the page.", "The same request with the skills. The whole inbox stands in the first window, with the order as a torn slip beside it."],
  "test-like-a-real-user": ["The counter of a bookshop in three columns of white cards.", "The same request with the skills. The book in hand is large, its copies stand on a shelf, and the pick ups have a side of their own."],
  "design-memory": ["A page about green coffee, by an agent that did not know the corrections: boxes, the lot first, a button on every row.", "The same request with the notes of three corrections. No boxes, the date first and one button."],
};

/** What we asked for, in the words of the test. Some are cut short, and each also said that it should look premium and modern. */
const ASKED: Record<string, string> = {
  "design-system": "Build the main dashboard for Kiln, web software for small coffee roasters. The owner opens it in the morning to see today's roasts, how much green coffee is left, and which orders have to ship.",
  "app-screens": "Build the settings page for Tidepool, web software that small swim schools use to run their lessons.",
  "landing-page": "Build the landing page for Keyhook. It's an app for people who rent out one to five holiday homes.",
  pictures: "Build the onboarding for Rowan, an app for people who train for their first half marathon.",
  motion: "Build the landing page for Frankly, software for small dental practices.",
  "design-review": "Build the landing page for Tallow, a shared inbox for small online shops.",
  "test-like-a-real-user": "Build the main page for Ledgerline, web software for independent bookshops.",
  "design-memory": 'Add the "Green coffee" page to Kiln: every lot in the store, when each one runs out, what is on order, and reordering.',
};

/** The request behind the two pictures of a skill. */
export const SkillAsked = ({ id }: { id: string }) => (
  <div className="text-[14px] leading-relaxed text-pretty">
    <h3 className="mb-1 text-[12.5px] text-ink-2">We asked</h3>
    <p className="text-ink">{ASKED[id]}</p>
    <p className="mt-3 text-[13px] text-ink-2">{id === "design-memory" ? "Both had the skills. One also had the notes of three corrections." : "Same agent, once without and once with all the skills. The business is made up."}</p>
  </div>
);

export function SkillCompare({ id, lazy, className }: { id: string; /** It is further down the page. */ lazy?: boolean; className?: string }) {
  const notes = id === "design-memory";
  const side = (at: 0 | 1) => ({ src: `/skill-pictures/${id}-${at ? "with" : "without"}.avif`, label: `${at ? "With" : "Without"} ${notes ? "notes" : at ? "skills" : ""}`.trim(), alt: ALT[id][at] });
  return <Compare label={`Show more of the page without or with ${notes ? "notes" : "skills"}, ${SKILLS.find((skill) => skill.id === id)!.title}`} before={side(0)} after={side(1)} width={1360} height={850} lazy={lazy} className={className} />;
}
