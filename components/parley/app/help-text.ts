import type { FormArticle } from "@/lib/form-help"
import { paths } from "@/components/parley/app/paths"

/* The help of the app. Write yours here, or load it from where you keep it. */
export const ARTICLES: FormArticle[] = [
  {
    id: "first-form", topic: "Start", title: "Make your first form", short: "Describe it, or start from a template.",
    steps: ["Open New form, and say in a sentence what you want to know. You can also pick a template.", "Press a question to write it. The settings beside it change what kind of answer it takes.", "Press Try it to answer it yourself. Nothing you answer there is kept.", "Press Publish, and send the link to people."],
    tip: "Ask only what you will use. Most people finish a form of five questions.", go: { label: "Make a form", href: paths.start }, words: "create start begin template ai", next: ["publish", "look", "send"],
  },
  {
    id: "publish", topic: "Start", title: "Change a form that is out already", short: "People see your changes only once you publish them.",
    steps: ["Change what you like. It is saved while you write.", "Look at the top: it says that you have changes that are not out yet.", "Press Publish. From then on people answer the new form."],
    tip: "Answers that came before stay as they were given. In Versions you can look at an old form, and bring it back.", words: "update edit draft version live undo", next: ["first-form", "languages"],
  },
  {
    id: "look", topic: "Start", title: "Give a form your colours and logo", short: "Pick a look, or make a brand kit for all your forms.",
    steps: ["Open the form, then Look, and pick one.", "Change its colours, its font and its picture beside the page.", "To use the same look again, make a brand kit from your logo or your website."],
    go: { label: "Open brand kits", href: paths.kits }, words: "design theme brand font color logo", next: ["landing", "first-form"],
  },
  {
    id: "rules", topic: "Questions", title: "Skip questions that don't fit", short: "Send people another way when they give an answer.",
    steps: ["Open the form, then Logic. The map shows every way through.", "Press a question, and add a rule: when this is the answer, go there.", "Look at the map again. A question that nobody reaches is marked."],
    tip: "The first rule that fits wins, so put the strict ones on top.", words: "logic branch jump condition skip", next: ["quiz", "first-form"],
  },
  {
    id: "quiz", topic: "Questions", title: "Make a quiz with points", short: "Say which answers are right, and what each one is worth.",
    steps: ["Open the form, then Logic, then Quiz.", "Turn on the points, and mark the right answers.", "Write an ending for each score, such as from 0 to 5 points."],
    words: "score points test right wrong grade", next: ["rules", "answers"],
  },
  {
    id: "languages", topic: "Questions", title: "Ask in more than one language", short: "People read the form in the language of their browser.",
    steps: ["Open the form, then Languages from the menu at the top.", "Add a language. The texts are filled in for you.", "Read them, and change what is not right. Then publish."],
    words: "translate translation french spanish german", next: ["publish", "send"],
  },
  {
    id: "send", topic: "Get answers", title: "Send a form to people", short: "By link, by email, or on your own site.",
    steps: ["Open the form, then Share.", "Copy the link, or write the addresses under Emails.", "For your own site, pick how it shows, and copy the code into your page."],
    tip: "Make a link for each place, and you see later which one brought the answers.", words: "share link email embed website qr code invite", next: ["landing", "who"],
  },
  {
    id: "landing", topic: "Get answers", title: "Put a page around a form", short: "Say what it is about first, then ask.",
    steps: ["Open Pages, and press New page.", "Pick the form, and a page to start from.", "Change the words and the parts, and publish it."],
    go: { label: "Make a page", href: paths.landingStart() }, words: "landing page website site builder", next: ["send", "look"],
  },
  {
    id: "who", topic: "Get answers", title: "Say who can answer, and when", short: "Days, a password, and one answer from each person.",
    steps: ["Open the form, then Share, then Who can answer.", "Set the first and the last day, or how many answers you want.", "Add a password, or take one answer from each email address."],
    words: "close schedule limit password once spam", next: ["send", "answers"],
  },
  {
    id: "answers", topic: "Read answers", title: "Read and share what people said", short: "As a summary, as a table, or one by one.",
    steps: ["Open the form, then Answers.", "Pick a view: a summary, the table, over time, or two groups beside each other.", "Press Share a report, and send the link to someone without an account."],
    tip: "The table can be saved as a file for a spreadsheet.", go: { label: "See all answers", href: paths.latest }, words: "results report export csv excel spreadsheet responses", next: ["contacts", "limit"],
  },
  {
    id: "contacts", topic: "Read answers", title: "Write to the people who answered", short: "Everyone who leaves an address becomes a contact.",
    steps: ["Open Contacts. You see everyone, with what they said.", "Put them in groups, or bring in a file with more people.", "Open Automations, and pick what starts one, such as a new answer. Add the emails."],
    go: { label: "Open automations", href: paths.automations }, words: "email automation follow up crm people group", next: ["answers", "send"],
  },
  {
    id: "team", topic: "Team and account", title: "Work with your team", short: "Invite people, and say what they see.",
    steps: ["Open the settings, then People, and write their addresses.", "Pick what they can do. A viewer reads, a member makes forms, an admin does everything but delete the workspace.", "To keep forms to a few people, press the menu beside a space, then Who sees it."],
    go: { label: "Invite people", href: paths.settings("people") }, words: "invite member role permission share space collaborate", next: ["two-step", "limit"],
  },
  {
    id: "limit", topic: "Team and account", title: "When the month is full", short: "New answers are kept for you, and nobody sees an error.",
    steps: ["Open the settings, then Usage. You see how the month goes, and which forms use the most.", "Get a bigger plan, and the answers that wait show right away.", "Or wait: the count starts over on the first day of the month."],
    go: { label: "See the usage", href: paths.settings("usage") }, words: "plan upgrade quota billing price limit", next: ["team"],
  },
  {
    id: "two-step", topic: "Team and account", title: "Ask for a code when you sign in", short: "So a password alone is not enough.",
    steps: ["Open the settings, then Security, and turn on the second step.", "Add the key to an authenticator app on your phone, and write the code it shows.", "Keep the spare codes somewhere safe. Each one lets you in once, without the phone."],
    go: { label: "Open security", href: paths.settings("security") }, words: "2fa two factor authenticator otp security password backup codes phone lost", next: ["team"],
  },
]
