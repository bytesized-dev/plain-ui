import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { touchedProduct } from "./changed";
import { walk, type Someone } from "./person";
import { PEOPLE, SIZES, expect, open as visit, pick as mode, settled, test } from "./test";

/* The flows of the forms product, the ones `lib/products.ts` lists, on its sample data. */
/** Firefox reports a font as failed when a page is left while it loads, so the page before is done first. */
const open = async (page: Page, path: string) => {
  await page.waitForFunction(() => document.fonts.status === "loaded");
  await visit(page, path);
};
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: true });
const box = (page: Page, name: string | RegExp) => page.getByRole("textbox", { name, exact: true });
const title = (page: Page, name: string | RegExp) => expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
/** The part of a form that is asked now. A form is answered in its own region. */
const asks = (page: Page, name: string | RegExp) => expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
/** Goes to a row of choices and picks another. The arrow keys move inside it, and Tab goes past it. */
const pick = async (page: Page, { press, choose }: Someone, row: string, name: string | RegExp) => {
  /* The website keeps the page before this one, hidden, and it can have a row with the same name. */
  const group = page.locator(`[aria-label="${row}"]`).filter({ visible: true });
  await press(group.locator("[aria-checked=true], :checked").first(), "Space");
  await choose(group.getByRole("radio", { name }));
};
/** Picks a choice of a form: by keyboard with the letter beside it. */
const say = async (page: Page, { press }: Someone, by: string, letter: string, name: RegExp) => {
  if (by === "keyboard") await page.keyboard.press(letter);
  else await press(page.getByRole("radio", { name }));
};
/** On a phone the builder shows its list, the page or the settings, one at a time. */
const pane = async (page: Page, person: Someone, name: "Parts" | "Write" | "Settings") => {
  if (await page.getByRole("radio", { name, exact: true }).isVisible()) await pick(page, person, "Show", name);
};

/** Opens the menu of the account, which a phone keeps in the panel, and picks from it. */
const account = async (page: Page, { press, choose }: Someone, name: string | RegExp) => {
  const panel = button(page, "Open the menu");
  if (await panel.isVisible()) await press(panel);
  await press(button(page, /^Account of /));
  await choose(page.getByRole("menuitem", { name }));
};

/** In as Jo, who has eight forms with answers, and on to a page. */
async function jo(page: Page, { press, type }: Pick<Someone, "press" | "type">, path = "/parley", email = "jo@example.com") {
  await open(page, "/parley/sign-in");
  await type(box(page, "Email"), email);
  await press(button(page, "Continue with email"));
  await type(box(page, "Password"), "a long password");
  await press(button(page, "Log in"));
  await title(page, "Forms");
  if (path !== "/parley") await open(page, path);
}

walk({
  "sign up, open the link from the email and start with a form that fits": async (page, { press, type }) => {
    await open(page, "/parley/sign-in?step=sign-up");
    await press(button(page, "Sign up with email"));
    await type(box(page, "Email"), "ada@plainui.dev");
    await type(box(page, "Password"), "a Long passw0rd!");
    await press(page.getByRole("checkbox").first(), "Space");
    await press(button(page, "Create my account"));
    await title(page, "Check your email");
    /* The sample opens the link in the email by itself. */
    await title(page, "Nice to meet you");
    await expect(box(page, "Your name")).not.toHaveValue("");
    await type(box(page, "Your name"), " ");
    await press(button(page, "Go on"));
    await expect(page.getByText("Write your name.")).toBeVisible();
    await type(box(page, "Your name"), "Ada Park");
    await type(box(page, "Where you work"), "Park Ceramics");
    await press(button(page, "Go on"));
    await title(page, "What will you use forms for?");
    await press(button(page, "Hearing from customers"));
    await press(button(page, "Go on"));
    await title(page, "Start with one of these");
    await press(page.getByRole("main").getByRole("listitem").getByRole("button").first());
    await expect(button(page, "Publish")).toBeVisible();
  },

  "write a form with a rule, publish it, and answer it both ways": async (page, person) => {
    const { press, type, choose } = person;
    await jo(page, person, "/parley/new");
    await pick(page, person, "How to start", /^Start empty/);
    await type(box(page, "Name"), "Open day");
    await press(button(page, "Start"));
    await expect(page.getByText("Your form is empty").or(button(page, "Add a question")).first()).toBeVisible();

    await press(button(page, "Add a question").first());
    const picker = page.getByRole("dialog", { name: "Add a question" });
    await type(picker.getByRole("searchbox"), "yes");
    await press(picker.getByRole("button", { name: /^Yes or no/ }));
    await expect(box(page, "Question 1")).toBeFocused();
    await page.keyboard.type("Are you coming?");

    await pane(page, person, "Parts");
    await press(button(page, "Add a question").first());
    await type(picker.getByRole("searchbox"), "name");
    await press(picker.getByRole("button", { name: /^Short text/ }));
    await expect(box(page, "Question 2")).toBeFocused();
    await page.keyboard.type("What is your name?");

    await pane(page, person, "Parts");
    await press(button(page, "Add an ending"));
    await expect(box(page, "Title of the ending")).toBeFocused();
    await page.keyboard.type("What a pity");

    /* "No" goes to the second ending. */
    await pane(page, person, "Parts");
    await press(page.getByRole("button", { name: /Are you coming\?/ }));
    await pane(page, person, "Settings");
    await pick(page, person, "Settings of the question", "Then");
    await press(button(page, "Add a rule"));
    await press(page.getByRole("combobox", { name: "Which answer" }));
    await choose(page.getByRole("option", { name: "No", exact: true }));
    await press(page.getByRole("combobox", { name: "Rule 1 goes to" }));
    await choose(page.getByRole("option", { name: /What a pity/ }));

    await press(button(page, "Publish"));
    await title(page, "Send the link");
    const link = await page.getByRole("link", { name: /^Open it/ }).getAttribute("href");

    const other = await page.context().newPage();
    await open(other, new URL(link!).pathname);
    await asks(other, /Are you coming\?/);
    await other.keyboard.press("n");
    /* This answer ends the form, so it waits for the button instead of sending itself. */
    await expect(button(other, "Send")).toBeVisible();
    await expect(other.getByRole("radio", { name: "No" })).toBeChecked();
    await asks(other, /Are you coming\?/);
    await other.keyboard.press("Enter");
    await asks(other, "What a pity");

    await other.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith("parley-answer")).forEach((key) => localStorage.removeItem(key)));
    await other.reload();
    await asks(other, /Are you coming\?/);
    await other.keyboard.press("y");
    await asks(other, /What is your name\?/);
    await expect(other.getByRole("textbox")).toBeFocused();
    await other.keyboard.type("Ada");
    await other.keyboard.press("Enter");
    await asks(other, "Thank you");

    await press(page.getByRole("link", { name: /^Answers/ }));
    await title(page, "Answers");
    await expect(page.getByText("Ada", { exact: true })).toBeVisible();
  },

  "answer a whole form, leave in the middle and come back": async (page, { press, type, choose }) => {
    await open(page, "/parley/to/spring-class");
    await title(page, "Save your place");
    await press(button(page, "Sign up"));
    await asks(page, /Who is coming\?/);
    await press(button(page, "Next"));
    await expect(page.getByText("This one needs an answer.")).toBeVisible();
    await type(box(page, /First name/), "Ada");
    await type(box(page, /Last name/), "Park");
    await type(box(page, /Email/), "ada@");
    await type(box(page, /Phone/), "+1 555 0100");
    await press(button(page, "Next"));
    await expect(page.getByText(/^That email is not complete/)).toBeVisible();
    await type(box(page, /Email/), "ada@example.com");
    await press(button(page, "Next"));
    await asks(page, /Which class\?/);

    await page.reload();
    await asks(page, /Which class\?/);
    await expect(button(page, "Start over")).toBeVisible();
    const list = page.getByRole("combobox", { name: /Which class/ });
    await expect(list).toBeVisible();
    if (await list.evaluate((part) => part.tagName === "SELECT")) await list.selectOption({ label: "Tuesday evening" });
    else {
      await press(list);
      await choose(page.getByRole("option", { name: "Tuesday evening" }));
    }
    await press(button(page, "Next"));
    await asks(page, /Have you done this before, Ada\?/);
    /* The letter beside an answer picks it. A phone has no letters to press. */
    if (page.viewportSize()!.width > 600) await page.keyboard.press("b");
    else await press(page.getByRole("radio", { name: /Once or twice/ }));
    await asks(page, /Anything we should know\?/);
    await press(button(page, "Skip"));
    await asks(page, /Can we keep these details/);
    await press(page.getByRole("radio", { name: /I agree/ }), "Space");
    await press(button(page, "Send"));
    await asks(page, "Your place is saved");
  },

  "book a time, sign and pay, also when the answer of the bank gets lost": async (page, { press, type, choose }, by) => {
    await open(page, "/parley/to/private-lesson");
    await press(button(page, "Pick a time"));
    await asks(page, /When would you like to come\?/);
    const times = page.getByRole("radiogroup", { name: "Time" });
    await expect(times).toBeVisible();
    await press(button(page, "Later days"));
    await expect(button(page, "Earlier days")).toBeEnabled();
    await expect(times).toBeVisible();
    await press(times.getByRole("radio").first(), "Space");
    /* A press goes on by itself. With the keys, Enter does. */
    if (by === "keyboard") await page.keyboard.press("Enter");
    await asks(page, /Who are you\?/);
    await type(box(page, /First name/), "Ada");
    await type(box(page, /Last name/), "Park");
    await type(box(page, /Email/), "ada@example.com");
    await press(button(page, "Next"));

    /* Two questions on one page, and each says what is wrong with it. */
    await asks(page, /Is it a present\?/);
    await press(button(page, "Next"));
    await expect(page.getByText("This one needs an answer.")).toBeVisible();
    const people = page.getByRole("slider", { name: /How many of you/ });
    await expect(people).toBeFocused();
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowRight");
    await expect(people).toHaveValue("2");
    await press(page.getByRole("checkbox", { name: /don't write to them/ }), "Space");
    await press(button(page, "Next"));

    await asks(page, /The kiln is hot/);
    await press(button(page, "Next"));
    await expect(page.getByText("Sign before you go on.")).toBeVisible();
    await press(page.getByRole("radio", { name: "Draw", exact: true }), "Space");
    await choose(page.getByRole("radio", { name: "Type", exact: true }));
    await type(box(page, "Your full name"), "Ada Park");
    await press(button(page, "Next"));

    await asks(page, /The deposit/);
    await press(button(page, "Pay $25.00"));
    await expect(page.getByText("Check the card number.")).toBeVisible();
    await type(box(page, "Card number"), "4000000000000119");
    await type(box(page, "Expires"), "1235");
    await type(box(page, "Security code"), "123");
    await type(box(page, "Name on the card"), "Ada Park");
    await press(button(page, "Pay $25.00"));
    await expect(page.getByText("We don't know yet if this went through")).toBeVisible();
    /* They load the page again instead of checking, and pay once more. The money is only taken once. */
    await page.reload();
    await asks(page, /The deposit/);
    await type(box(page, "Card number"), "4242424242424242");
    await type(box(page, "Expires"), "1235");
    await type(box(page, "Security code"), "123");
    await type(box(page, "Name on the card"), "Ada Park");
    await press(button(page, "Pay $25.00"));
    await expect(page.getByText("Paid $25.00")).toBeVisible();
    await expect(page.getByText("Card ending in 0119")).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Paid $25.00" })).toBeFocused();
    /* It stays paid, also for someone who starts over and comes back later. */
    await press(button(page, "Start over"));
    await title(page, /^An hour at the wheel/);
    await page.reload();
    await asks(page, /When would you like to come\?/);
    await press(page.getByRole("radiogroup", { name: "Time" }).getByRole("radio").first(), "Space");
    if (by === "keyboard") await page.keyboard.press("Enter");
    await asks(page, /Who are you\?/);
    await type(box(page, /First name/), "Ada");
    await type(box(page, /Last name/), "Park");
    await type(box(page, /Email/), "ada@example.com");
    await press(button(page, "Next"));
    await asks(page, /Is it a present\?/);
    await press(button(page, "Next"));
    await expect(people).toBeFocused();
    await page.keyboard.press("End");
    await press(button(page, "Next"));
    await asks(page, /The kiln is hot/);
    await press(page.getByRole("radio", { name: "Draw", exact: true }), "Space");
    await choose(page.getByRole("radio", { name: "Type", exact: true }));
    await type(box(page, "Your full name"), "Ada Park");
    await press(button(page, "Next"));
    await expect(page.getByText("Paid $25.00")).toBeVisible();
    await press(button(page, "Send"));
    await asks(page, "See you then, Ada");
  },

  "ask for a box to tick on the page of the question before it": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/next/build");
    await pane(page, person, "Parts");
    await press(page.getByRole("button", { name: /Shall we tell you/ }));
    await pane(page, person, "Parts");
    await press(button(page, "Add a question").first());
    const picker = page.getByRole("dialog", { name: "Add a question" });
    await type(picker.getByRole("searchbox"), "checkbox");
    await press(picker.getByRole("button", { name: /^One box/ }));
    await expect(box(page, "Question 4")).toBeFocused();
    await page.keyboard.type("One more thing");
    await type(box(page, "Words beside the box"), "Write to me about classes too");
    await pane(page, person, "Settings");
    await press(page.getByRole("switch", { name: "On the same page" }), "Space");
    await pane(page, person, "Write");
    await expect(page.getByText("On one page with question 3")).toBeVisible();
    await expect(page.getByText("Saved, not published yet").first()).toBeAttached();
    await press(page.getByRole("link", { name: /^Preview/ }));
    await asks(page, /Which one should we make next\?/);
    await press(page.getByRole("checkbox", { name: /Night bowl/ }), "Space");
    await press(button(page, "Next"));
    await asks(page, /What would you pay/);
    await press(button(page, "Skip"));
    await asks(page, /Shall we tell you/);
    await asks(page, /One more thing/);
    await expect(page.getByRole("checkbox", { name: "Write to me about classes too" })).toBeVisible();
  },

  "change the link, invite people and close the form": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/spring/share");
    await press(button(page, "Change the end of the link"));
    const dialog = page.getByRole("dialog", { name: "Change the end of the link" });
    await type(dialog.getByRole("textbox"), "wholesale");
    await press(dialog.getByRole("button", { name: "Change it" }));
    await expect(dialog.getByRole("alert")).toBeVisible();
    await type(dialog.getByRole("textbox"), "Spring 2027");
    await press(dialog.getByRole("button", { name: "Change it" }));
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("link", { name: /^Open it/ })).toHaveAttribute("href", /\/to\/spring-2027$/);

    await pick(page, person, "Show", "Emails");
    await type(box(page, "To"), "ada@example.com, nope");
    await press(button(page, "Send"));
    await expect(page.getByText("This is not an email address: nope")).toBeVisible();
    await type(box(page, "To"), "lena@example.com kofi@example.com");
    await press(button(page, "Send"));
    await expect(page.getByText("1 of 4 answered")).toBeVisible();

    await pick(page, person, "Show", "Your site");
    await pick(page, person, "How it shows", "Popup");
    await expect(page.getByRole("region", { name: "The code" })).toContainText("showModal");
    await type(box(page, "Words on the button"), "Save my place");
    const site = page.frameLocator('iframe[title="A page with the form on it"]');
    await site.getByRole("button", { name: "Save my place" }).click();
    await expect(site.getByRole("dialog", { name: "Spring class sign-up" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(site.getByRole("dialog")).toBeHidden();

    await pick(page, person, "Show", "Who can answer");
    await press(page.getByRole("switch", { name: "Take answers" }), "Space");
    await expect(page.getByText("Closed to answers")).toBeVisible();
    const other = await page.context().newPage();
    await open(other, "/parley/to/spring-2027");
    await expect(other.getByText("This form is closed", { exact: true })).toBeVisible();
  },

  "keep a form for the people who have the password, once each": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/spring/share?view=who");
    await press(button(page, "Set a password"));
    const dialog = page.getByRole("dialog", { name: "Set a password" });
    await expect(dialog.getByRole("textbox")).toBeFocused();
    await type(dialog.getByRole("textbox"), "abc");
    await press(dialog.getByRole("button", { name: "Save" }));
    await expect(dialog.getByRole("alert")).toBeVisible();
    await type(dialog.getByRole("textbox"), "kiln-door");
    await press(dialog.getByRole("button", { name: "Save" }));
    await expect(dialog).toBeHidden();
    await person.pick(page.getByRole("combobox", { name: "How often one person can answer" }), "Once from each browser");
    await expect(page.getByText(/^Counted by browser/)).toBeVisible();

    await open(page, "/parley/to/spring-class?_from=newsletter");
    await title(page, "This form has a password");
    await type(page.getByLabel("Password"), "kiln");
    await press(button(page, "Open the form"));
    await expect(page.getByRole("alert").filter({ hasText: "That is not the password. Try again." })).toBeVisible();
    await type(page.getByLabel("Password"), "kiln-door");
    await press(button(page, "Open the form"));
    await title(page, "Save your place");

    await open(page, "/parley/f/spring/share?view=who");
    await press(button(page, "Change when it opens and closes"));
    const days = page.getByRole("dialog", { name: "Open and close by itself" });
    await days.getByLabel("First day").fill("2099-05-02");
    await days.getByLabel("Last day").fill("2099-05-01");
    await press(days.getByRole("button", { name: "Save" }));
    await expect(days.getByRole("alert")).toBeVisible();
    await days.getByLabel("Last day").fill("");
    await press(days.getByRole("button", { name: "Save" }));
    await expect(days).toBeHidden();
    await expect(page.getByText("Published, opens later")).toBeVisible();
    await open(page, "/parley/to/spring-class");
    await title(page, "This form opens on May 2, 2099");
  },

  "make links for places, dress up the link and use a web address": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/settings/addresses");
    await press(button(page, "Add an address"));
    const dialog = page.getByRole("dialog", { name: "Add an address" });
    await type(dialog.getByRole("textbox"), "example.com");
    await press(dialog.getByRole("button", { name: "Go on" }));
    await expect(dialog.getByRole("alert")).toContainText("forms.example.com");
    await type(dialog.getByRole("textbox"), "https://forms.kiln.example/");
    await press(dialog.getByRole("button", { name: "Go on" }));
    const card = page.getByRole("region", { name: "forms.kiln.example" });
    await press(card.getByRole("button", { name: "Check the records" }));
    await expect(card.getByText(/one record was missing/)).toBeVisible();
    await press(card.getByRole("button", { name: "Look again" }));
    await expect(card.getByText("Works", { exact: true })).toBeVisible();
    await expect(card).toBeFocused();

    await open(page, "/parley/f/spring/share");
    await person.pick(page.getByRole("combobox", { name: "Web address" }), "forms.kiln.example");
    await expect(page.getByText("forms.kiln.example/spring-class", { exact: true })).toBeVisible();
    await press(button(page, "New link"));
    const place = page.getByRole("dialog", { name: "New link" });
    await type(place.getByRole("textbox"), "newsletter");
    await press(place.getByRole("button", { name: "Make the link" }));
    await expect(place.getByRole("alert")).toBeVisible();
    await type(place.getByRole("textbox"), "Market stall");
    await press(place.getByRole("button", { name: "Make the link" }));
    await expect(page.getByText("forms.kiln.example/spring-class?_from=market-stall")).toBeVisible();
    await press(button(page, "More for Market stall"));
    await press(page.getByRole("menuitem", { name: "Delete" }));
    await press(button(page, "Delete the link"));
    await expect(page.getByText("Market stall", { exact: true })).toBeHidden();
    await expect(button(page, "New link")).toBeFocused();

    await pick(page, person, "Show", "Link picture");
    await type(box(page, "Title"), "Come and make a bowl");
    await expect(page.getByRole("figure").getByText("Come and make a bowl")).toHaveCount(2);
    await press(page.getByRole("switch", { name: "Let search engines list it" }), "Space");
    await expect(page.getByRole("figure")).toHaveCount(3);
    await expect(page.getByText("Saved and published")).toBeVisible();
    await page.reload();
    await expect(box(page, "Title")).toHaveValue("Come and make a bowl");
  },

  "talk about a question with the team": async (page, person) => {
    const { press, type, choose } = person;
    await jo(page, person, "/parley/f/spring/build");
    await press(page.getByRole("button", { name: /Who is coming\?/ }));
    await pane(page, person, "Settings");
    await pick(page, person, "Beside the form", "Comments (2)");
    const theirs = page.getByRole("article", { name: "Comment by Theo Lindqvist" });
    await press(theirs.getByRole("button", { name: "Reply" }));
    await type(page.getByRole("textbox", { name: "Reply to Theo Lindqvist" }), "I made it optional.");
    await press(theirs.getByRole("button", { name: "Reply" }));
    /* The box still holds the same words until the reply is posted, so only the posted paragraph counts. */
    await expect(theirs.getByRole("paragraph").filter({ hasText: "I made it optional." })).toBeVisible();
    await press(button(page, "Comment"));
    await expect(page.getByText("Write something first.")).toBeVisible();
    await type(page.getByRole("textbox", { name: "Say something about this part" }), "Ask for the last name too?");
    await press(button(page, "Comment"));
    const mine = page.getByRole("article", { name: "Comment by Jo Reyes" });
    await expect(mine).toContainText("Ask for the last name too?");
    await expect(page.getByRole("radio", { name: "Comments (3)" })).toBeVisible();
    await press(theirs.getByRole("button", { name: "Mark as done" }));
    await expect(theirs).toBeHidden();
    await press(mine.getByRole("button", { name: "More" }));
    await choose(page.getByRole("menuitem", { name: "Delete the comment" }));
    await expect(mine).toBeHidden();
    await pick(page, person, "Which comments", "All");
    await press(page.getByRole("button", { name: /^2\. Which class/ }));
    await expect(page.getByRole("article", { name: "Comment by Mina Okafor" })).toBeVisible();
    await page.reload();
    await expect(button(page, "Published")).toBeVisible();
    await pane(page, person, "Settings");
    await pick(page, person, "Beside the form", "Comments (1)");
    await pick(page, person, "Which comments", "Done");
    await expect(theirs).toContainText("I made it optional.");
  },

  "ask in French too, and answer it in French": async (page, person, by) => {
    const { press, type, choose } = person;
    await jo(page, person, "/parley/f/spring/build");
    await press(button(page, "More for this form"));
    await choose(page.getByRole("menuitem", { name: "Languages" }));
    await title(page, "Languages");
    await press(button(page, "Add a language"));
    await choose(page.getByRole("menuitem", { name: "Français" }));
    await expect(page.getByText("0 of 19 texts")).toBeVisible();
    await type(page.getByRole("region", { name: "Question 3" }).getByRole("textbox", { name: "Question in Français" }), "Déjà essayé ?");
    await expect(page.getByText("[answer 1] is missing. It stands for an answer.")).toBeVisible();
    await press(button(page, "Translate the rest"));
    await expect(page.getByText("19 of 19 texts")).toBeVisible();
    await press(button(page, "Publish changes"));
    await expect(button(page, "Published")).toBeVisible();

    await open(page, "/parley/to/spring-class");
    await expect(page.getByRole("heading", { name: "Save your place" })).toBeVisible();
    /* Its name is in the language that is picked, so it changes with it. */
    const languages = page.getByRole("combobox", { name: /^(Language|Langue|Idioma)$/ });
    await person.pick(languages, "Français");
    await press(button(page, "M'inscrire"));
    await asks(page, /Qui vient/);
    await type(box(page, "Prénom"), "Ana");
    /* Safari reads letters that are less than a second apart as one word, so a second word this fast finds nothing. The line above is one key away. */
    if (by === "keyboard") await languages.press("ArrowUp");
    else await person.pick(languages, "Español");
    await asks(page, /¿Quién viene\?/);
    await expect(box(page, "Nombre")).toHaveValue("Ana");
    await page.reload();
    await expect(page.getByRole("heading", { name: "Reserva tu plaza" })).toBeVisible();
  },

  "see what changed, and bring an old version back": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/spring/versions");
    await press(page.getByRole("button", { name: /^Before Thursdays/ }));
    await expect(page.getByRole("list", { name: "Changes" })).toContainText("Sign up for a class");
    await pick(page, person, "Look at", "The form");
    await expect(page.getByRole("heading", { name: "Save your place" })).toBeVisible();
    await press(button(page, "Bring it back"));
    await press(page.getByRole("dialog").getByRole("button", { name: "Bring it back" }));
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(button(page, "Publish changes")).toBeVisible();
    await press(button(page, "Name it"));
    await type(page.getByRole("dialog").getByRole("textbox", { name: "Name" }), "Three days");
    await press(page.getByRole("dialog").getByRole("button", { name: "Save" }));
    await expect(page.getByRole("heading", { name: "Three days" })).toBeVisible();
    await press(button(page, "Publish changes"));
    await expect(button(page, "Published")).toBeVisible();
    await open(page, "/parley/to/spring-class");
    await press(button(page, "Sign up"));
    await asks(page, /Who is coming/);
    /* The version before the translations had one language. */
    await expect(page.getByRole("combobox", { name: "Language" })).toBeHidden();
  },

  "check a form for everyone, and fix it": async (page, person) => {
    const { press } = person;
    await jo(page, person, "/parley/f/rules/check");
    await title(page, "Can everyone answer it?");
    await press(button(page, "Fix: Question 4 has 14 choices in a row"));
    await expect(page.getByRole("heading", { name: "1 thing to look at" })).toBeVisible();
    await press(button(page, /^Show: The button of question 2/));
    await expect(page.getByRole("button", { name: /The kiln is hot/ })).toHaveAttribute("aria-current", "true");
  },

  "make an automation, try it, and start it for someone": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/automations");
    await press(page.getByRole("link", { name: "New automation" }));
    await title(page, "New automation");
    await press(button(page, /Welcome new people/));
    await title(page, "Welcome new people");
    const steps = page.getByRole("list", { name: "Steps" });

    /* It does not run while something is missing. */
    await press(page.getByRole("switch", { name: "Run this automation" }), "Space");
    await expect(page.getByText("Pick a group. Then turn it on.")).toBeVisible();
    await press(steps.getByRole("button", { name: /^When/ }));
    await person.pick(steps.getByRole("combobox", { name: "Group" }), "Shops");
    await expect(steps.getByRole("button", { name: /Someone joins Shops/ })).toBeVisible();

    await press(steps.getByRole("button", { name: "Add a step", exact: true }));
    await press(page.getByRole("menuitem", { name: "Change their groups" }));
    await person.pick(steps.getByRole("combobox", { name: "Group" }), "Regulars");
    await press(steps.getByRole("button", { name: "Move up" }));
    await expect(steps.getByRole("listitem").nth(3)).toContainText("Add to Regulars");
    await press(steps.getByRole("button", { name: /^Send an email.*Welcome/ }));
    await type(steps.getByRole("textbox", { name: "Subject" }), "Good to have you, {first name}");
    await press(steps.getByRole("button", { name: "See how it arrives" }));
    await expect(steps.getByRole("region", { name: "Your email" })).toContainText(/Good to have you, [A-Z]/);

    await press(page.getByRole("switch", { name: "Run this automation" }), "Space");
    await expect(page.getByRole("switch", { name: "Run this automation" })).toBeChecked();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    await press(button(page, "More"));
    await press(page.getByRole("menuitem", { name: "Start it for people" }));
    const start = page.getByRole("dialog", { name: "Start it for people" });
    await press(start.getByRole("button", { name: "Start" }));
    await expect(start.getByRole("alert")).toContainText("Pick someone first");
    await press(start.getByRole("checkbox").first(), "Space");
    await press(start.getByRole("button", { name: "Start" }));
    await expect(start).toBeHidden();
    await expect(page.getByRole("row", { name: /On the way/ })).toHaveCount(1);

    await press(page.getByRole("row", { name: /On the way/ }).getByRole("button"));
    const one = page.getByRole("dialog");
    await expect(one).toContainText("Good to have you");
    await press(one.getByRole("button", { name: "Take them out" }));
    await press(page.getByRole("alertdialog").getByRole("button", { name: "Take them out" }));
    await expect(page.getByRole("alertdialog")).toBeHidden();
    await expect(one).toContainText("Taken out");
    /* The button that asked is gone, and the keyboard is still in the dialog. */
    expect(await one.evaluate((part) => part.contains(document.activeElement))).toBe(true);
    await press(one.getByRole("button", { name: "Close" }));
    await press(page.getByRole("radio", { name: "Numbers" }));
    await expect(page.getByRole("region", { name: "Emails" })).toContainText("Good to have you");

    await page.reload();
    await title(page, "Welcome new people");
    await press(button(page, "More"));
    await press(page.getByRole("menuitem", { name: "Delete" }));
    await press(page.getByRole("alertdialog").getByRole("button", { name: "Delete" }));
    await title(page, "Automations");
    await expect(page.getByRole("link", { name: "Welcome new people" })).toHaveCount(0);
  },
  "see what an automation would send to someone": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/automations/a/after-class");
    await title(page, "Ask how the class was");
    if (await button(page, "Try it").isVisible()) await press(button(page, "Try it"));
    else {
      await press(button(page, "More"));
      await press(page.getByRole("menuitem", { name: "Try it" }));
    }
    const dialog = page.getByRole("dialog");
    await type(dialog.getByRole("searchbox"), "nobody at all");
    await expect(dialog.getByText("Nobody fits.")).toBeVisible();
    await type(dialog.getByRole("searchbox"), "kaya");
    await press(dialog.getByRole("button", { name: /Kaya/ }).first());
    await expect(dialog).toContainText("Nothing was sent");
    await expect(dialog).toContainText("Your bowl is ready");
    await expect(dialog).toContainText("Add to Regulars");
  },
  "bring people in, group them, and look at one": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/contacts/import");
    await type(box(page, "Or paste a list"), "Name;Mail;Clay\nKim Park;kim@kiln.example;Porcelain\nLee;lee@kiln.example;\nNobody;;");
    await press(button(page, "Next"));
    await expect(page.getByRole("heading", { name: "What is in each column?" })).toBeFocused();
    await expect(page.getByText("1 row has no email address")).toBeVisible();
    await person.pick(page.getByRole("combobox", { name: "What Clay is" }), "Make a new field for it");
    await press(button(page, "Add 2 people"));
    await expect(page.getByRole("heading", { name: "2 people added" })).toBeFocused();
    await press(button(page, "See them"));

    await type(page.getByRole("searchbox", { name: "Search people" }), "kiln.example");
    await expect(page.getByText("2 people", { exact: true })).toBeVisible();
    await press(button(page, "New group"));
    const made = page.getByRole("dialog", { name: "New group" });
    await type(made.getByRole("textbox"), "shops");
    await press(made.getByRole("button", { name: "Make it" }));
    await expect(made.getByRole("alert")).toContainText("already");
    await type(made.getByRole("textbox"), "Porcelain club");
    await press(made.getByRole("button", { name: "Make it" }));
    await title(page, "Porcelain club");
    await press(page.getByRole("link", { name: "Pick people" }));
    await title(page, "Contacts");
    await type(page.getByRole("searchbox", { name: "Search people" }), "kiln.example");
    await press(page.getByRole("checkbox", { name: "Pick all of them" }), "Space");
    await press(button(page, "Add to a group"));
    await press(page.getByRole("menuitem", { name: "Porcelain club" }));
    await expect(page.getByText("2 people are in Porcelain club")).toBeVisible();

    await press(page.getByRole("link", { name: /Kim Park/ }));
    await title(page, "Kim Park");
    await expect(page.getByText("Porcelain", { exact: true })).toBeVisible();
    await press(button(page, "Send a form"));
    const send = page.getByRole("dialog", { name: "Send a form" });
    await person.pick(send.getByRole("combobox", { name: "Form" }), "Find your clay");
    await press(send.getByRole("button", { name: "Send" }));
    await expect(page.getByText(/^Got an invite to/)).toBeVisible();
    await press(page.getByRole("switch", { name: "Send them forms" }), "Space");
    await press(page.getByRole("main").getByRole("link", { name: "Contacts" }));
    /* It shows here once the server has it. */
    await expect(page.getByRole("row", { name: /Kim Park/ })).toContainText("No emails");
    await page.reload();
    await press(page.getByRole("link", { name: /Kim Park/ }));
    await expect(page.getByRole("switch", { name: "Send them forms" })).not.toBeChecked();
    await press(button(page, "More"));
    await press(page.getByRole("menuitem", { name: "Delete this person" }));
    await press(button(page, "Delete"));
    await title(page, "Contacts");
    await expect(page.getByRole("link", { name: /Kim Park/ })).toBeHidden();
  },

  "find an answer, star it, tag it and delete it": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/spring/answers");
    await press(page.getByRole("button", { name: /^Never/ }));
    await expect(page.getByRole("button", { name: /Never Remove$/ })).toBeVisible();
    await press(button(page, "Clear"));
    await pick(page, person, "Show", "Where people stop");
    await expect(page.getByText(/^Most people stop at/)).toBeVisible();
    await pick(page, person, "Show", "All answers");
    await type(page.getByRole("searchbox", { name: "Search the answers" }), "ada");
    const table = page.getByRole("region", { name: "Answers" });
    await expect(table.getByRole("row", { name: /Ada/ }).first()).toBeVisible();
    await expect(table.getByRole("row", { name: /Greta/ })).toHaveCount(0);
    const rows = await table.getByRole("row").count();

    await press(table.getByRole("row").nth(1).getByRole("button").nth(1));
    const answer = page.getByRole("dialog");
    await expect(answer.getByRole("heading", { level: 2 })).toContainText("Ada");
    await press(answer.getByRole("button", { name: "Tag", exact: true }));
    await expect(answer.getByRole("textbox", { name: "New tag" })).toBeFocused();
    await page.keyboard.type("Call");
    await page.keyboard.press("Enter");
    await expect(answer.getByText("Call", { exact: true })).toBeVisible();
    await press(answer.getByRole("button", { name: "Delete it" }));
    const sure = page.getByRole("alertdialog");
    await press(sure.getByRole("button", { name: "Delete" }));
    await expect(answer).toBeHidden();
    await expect(table.getByRole("row")).toHaveCount(rows - 1);

    const file = page.waitForEvent("download");
    await press(button(page, "Download"));
    await press(page.getByRole("dialog", { name: "Download the answers" }).getByRole("button", { name: /^Download/ }));
    expect((await file).suggestedFilename()).toBe("Spring class sign-up.csv");
  },

  "save a view, hide a column and put back an answer that is real": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/workshop/answers?view=table");
    const views = page.getByRole("group", { name: "Saved views" });
    await press(views.getByRole("button", { name: "Did not finish", exact: true }));
    await expect(views.getByRole("button", { name: "Did not finish", exact: true })).toHaveAttribute("aria-pressed", "true");
    await press(views.getByRole("button", { name: "Everyone" }));
    await press(button(page, "Starred"));
    await press(button(page, "Save as a view"));
    const dialog = page.getByRole("dialog");
    await type(dialog.getByRole("textbox", { name: "Name" }), "did not finish");
    await press(dialog.getByRole("button", { name: "Save" }));
    await expect(dialog.getByText("Another view has this name.")).toBeVisible();
    await type(dialog.getByRole("textbox", { name: "Name" }), "Favourites");
    await press(dialog.getByRole("button", { name: "Save" }));
    await expect(views.getByRole("button", { name: "Favourites", exact: true })).toHaveAttribute("aria-pressed", "true");
    await press(views.getByRole("button", { name: "Everyone" }));

    const table = page.getByRole("region", { name: "Answers" });
    await expect(table.getByRole("columnheader").nth(3)).toHaveText("How was the day?");
    await press(button(page, "Columns"));
    await press(dialog.getByRole("button", { name: "Move How was the day? down" }));
    await press(dialog.getByRole("switch", { name: "Show Tags" }), "Space");
    await press(dialog.getByRole("button", { name: "Save" }));
    await expect(dialog).toBeHidden();
    await expect(table.getByRole("columnheader").nth(4)).toHaveText("How was the day?");
    await expect(table.getByRole("columnheader", { name: "Tags" })).toHaveCount(0);

    const all = await page.getByRole("status").filter({ hasText: /answers$/ }).innerText();
    await press(button(page, /not real$/));
    await press(table.getByRole("checkbox", { name: "Pick all of them" }), "Space");
    await press(button(page, "They are real"));
    await expect(page.getByRole("status").filter({ hasText: /answers$/ })).toHaveText(`${parseInt(all) + 4} answers`);
  },

  "compare groups, follow a question over time and find topics": async (page, person) => {
    const { press } = person;
    await jo(page, person, "/parley/f/workshop/answers");
    await pick(page, person, "Show", "Compare");
    await expect(page.getByRole("columnheader", { name: /saturday/ }).first()).toBeVisible();
    await pick(page, person, "Show", "Over time");
    await settled(page);
    await pick(page, person, "Step", "By month");
    await expect(page.getByRole("slider", { name: /by month/ })).toBeVisible();
    await pick(page, person, "Show", "Topics");
    await press(button(page, "Find the topics"));
    await press(button(page, /wrote about Working on the wheel/));
    await expect(page.getByRole("button", { name: /^Topic: Working on the wheel/ })).toBeVisible();
    await expect(page.getByRole("region", { name: "Answers" })).toBeVisible();
  },

  "mark every answer as not real and find them again": async (page, person) => {
    const { press } = person;
    await jo(page, person, "/parley/f/workshop/answers?view=table");
    const all = page.getByRole("checkbox", { name: "Pick all of them" });
    await press(all, "Space");
    await press(button(page, "Not real"));
    await expect(page.getByText("You marked every answer as not real.")).toBeVisible();
    await press(button(page, /not real$/));
    await press(all, "Space");
    await press(button(page, "They are real"));
    await expect(page.getByRole("region", { name: "Answers" })).toBeVisible();
  },

  "make a report, share its link and stop it": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/spring/answers");
    await press(page.getByRole("link", { name: "Share a report" }));
    await expect(page.getByRole("heading", { level: 1, name: "Report" })).toBeAttached();
    await type(box(page, "Title"), "Our spring class in numbers");
    const saved = () => expect(page.getByRole("banner").getByRole("status")).toHaveText(/^Saved/);
    const link = page.getByRole("switch", { name: /^Anyone with the link/ });
    await press(link, "Space");
    const address = await page.getByRole("link", { name: /^Open it/ }).getAttribute("href");
    await saved();
    await open(page, new URL(address!).pathname);
    await title(page, "Our spring class in numbers");
    await expect(page.getByText(/@example\.com/)).toHaveCount(0);
    await open(page, "/parley/f/spring/report");
    await press(link, "Space");
    await expect(link).not.toBeChecked();
    await saved();
    await open(page, new URL(address!).pathname);
    await title(page, "There is no report here");
  },

  "find a way on the map and send people another way": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/rules/logic");
    const main = page.getByRole("main");
    await press(main.getByRole("button", { name: /^1\. Who are you/ }));
    const side = page.getByRole("complementary", { name: "After question 1" });
    await press(side.getByRole("button", { name: "Add a rule" }));
    await expect(page.getByRole("banner").getByRole("status")).toHaveText(/saved/i);
    await press(side.getByRole("button", { name: "Give a tag" }));
    await type(side.getByRole("textbox", { name: "Give the tag" }), "Hello");
    const back = button(page, "Back to the map");
    if (await back.isVisible()) {
      await press(back);
      await expect(main.getByRole("button", { name: /^1\. Who are you/ })).toBeFocused();
    }
    await expect(main.getByRole("button", { name: /^1\. Who are you.*When .*: Welcome to the studio/ })).toContainText("Gives a tag");
    /* The word is one step, and the tag before it another. */
    await page.keyboard.press("ControlOrMeta+z");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(main.getByRole("button", { name: /^1\. Who are you/ })).not.toContainText("Gives a tag");
  },

  "answer a quiz that says what was right": async (page, person, by) => {
    const { press, type, pick } = person;
    await open(page, "/parley/to/know-your-clay");
    await press(button(page, "Test me"));
    await asks(page, /before anything else/);
    await say(page, person, by, "b", /Make it wet/);
    const mark = (name: string) => page.getByRole("group", { name, exact: true });
    await expect(mark("Not quite")).toContainText("The right answer: Wedge it");
    await expect(mark("Not quite")).toBeFocused();
    await press(button(page, "Next"));
    await asks(page, /ready for the kiln/);
    await say(page, person, by, "n", /No/);
    await expect(mark("Right")).toBeVisible();
    /* It was told, so nobody can change it, also not after going back. */
    await press(button(page, "Back"));
    await expect(mark("Not quite")).toBeVisible();
    await press(button(page, "Next"));
    await press(button(page, "Next"));
    await asks(page, /handle on a cup/);
    await say(page, person, by, "a", /leather-hard/);
    await expect(mark("Right")).toBeVisible();
    await press(button(page, "Next"));
    await type(page.getByRole("textbox"), "2");
    await press(button(page, "Next"));
    await expect(mark("Right")).toBeVisible();
    await press(button(page, "Next"));
    await pick(page.getByRole("combobox"), "Bisque");
    await press(button(page, "Next"));
    await press(button(page, "Send"));
    await asks(page, "You have clay on your hands");
    await expect(page.getByRole("region", { name: "Your answers" })).toContainText("4 of 5 right");
  },

  "make a quiz of a form and see how one went": async (page, person) => {
    const { type } = person;
    await jo(page, person, "/parley/f/shops/logic?view=quiz");
    await pick(page, person, "What decides the result", /Right answers/);
    await expect(page.getByRole("switch", { name: /^Say it right away/ })).toBeChecked();
    const field = page.getByRole("textbox", { name: "The right answer" }).first();
    await type(field, "Slip, wet clay");
    await expect(field).toHaveValue("Slip, wet clay");
    await type(page.getByRole("textbox", { name: "Why it is right" }).first(), "It is thin enough to pour.");
    await expect(page.getByRole("banner").getByRole("status")).toHaveText(/saved/i);
    await open(page, "/parley/f/quiz/answers");
    await pick(page, person, "Show", "Quiz");
    await expect(page.getByRole("region", { name: "Each question" })).toContainText("The hardest one is first.");
  },

  "work out a price from the answers": async (page, person, by) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/party/logic?view=variables");
    await press(button(page, "Add a variable"));
    await page.keyboard.type("deposit");
    await expect(page.getByText("Not used yet")).toBeVisible();
    await press(button(page, "Delete price"));
    await press(page.getByRole("alertdialog").getByRole("button", { name: "Cancel" }));
    await settled(page);
    await pick(page, person, "Show", "From the link");
    await type(box(page, "Name of the value"), "source");
    await press(button(page, "Add"));
    await expect(page.getByText("Something else has this name.")).toBeVisible();
    await type(box(page, "Name of the value"), "Coupon Code");
    await press(button(page, "Add"));
    await expect(page.getByText(/party-price\?source=\.\.\.&coupon_code=\.\.\.$/)).toBeVisible();

    await open(page, "/parley/to/party-price?source=poster");
    await press(button(page, "Work it out"));
    await type(page.getByRole("textbox"), "14");
    await press(button(page, "Next"));
    await asks(page, /want to make/);
    await say(page, person, by, "c", /wheel/);
    await asks(page, /set the table/);
    await say(page, person, by, "y", /Yes/);
    await asks(page, /That is about \$750/);
    await type(page.getByRole("textbox"), "ada@example.com");
    await press(button(page, "Send"));
    await asks(page, "Your offer is on its way");
    await open(page, "/parley/f/party/answers?view=table");
    await press(page.getByRole("row", { name: /ada@example.com/ }).getByRole("button").nth(1));
    const detail = page.getByRole("dialog");
    await expect(detail).toContainText("750");
    await expect(detail).toContainText("Big group");
    await expect(detail).toContainText("poster");
  },

  "write the emails and the words of a form, and see that they are used": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/rules/messages");
    await press(page.getByRole("switch", { name: "Send an email to the person who answered" }), "Space");
    await type(box(page, "Subject"), "Welcome,");
    await press(button(page, "Use an earlier answer"));
    await press(page.getByRole("menuitem", { name: /Who are you/ }));
    await expect(box(page, "Text")).toHaveValue(/\[answer 1\]$/);
    await type(box(page, "Text"), "Your shelf is ready, [answer 1].");
    await expect(page.getByRole("region", { name: "The email to them" }).getByText("Welcome,")).toBeVisible();
    await expect(page.frameLocator("iframe").getByText("Your shelf is ready, [answer 1].")).toBeVisible();
    /* The frame may not run scripts, and the email holds none. */
    const runs = await page.frameLocator("iframe").locator("body").evaluate((body) =>
      [...body.ownerDocument.querySelectorAll("*")].filter((part) => part.localName === "script" || [...part.attributes].some((one) => one.name.startsWith("on") || /^\s*javascript:/i.test(one.value))).length);
    expect(runs).toBe(0);
    await press(button(page, "Send a test"));
    const dialog = page.getByRole("dialog");
    await type(dialog.getByRole("textbox", { name: "Send it to" }), "fail@example.com");
    await press(dialog.getByRole("button", { name: "Send it" }));
    await expect(dialog.getByText("This address does not exist.")).toBeVisible();
    await type(dialog.getByRole("textbox", { name: "Send it to" }), "mina@example.com");
    await press(dialog.getByRole("button", { name: "Send it" }));
    await expect(dialog).toBeHidden();

    await pick(page, person, "Show", "Words of the form");
    await type(box(page, "Next"), "Go on");
    await type(box(page, "{n} percent done"), "Nearly");
    await expect(page.getByText(/^Keep \{n\} in it/)).toBeVisible();
    await press(button(page, 'Use "{n} percent done" again'));
    await expect(box(page, "{n} percent done")).toHaveValue("");
    await press(button(page, "Publish"));
    await title(page, "Send the link");

    await open(page, "/parley/to/studio-rules");
    await type(box(page, "First name"), "Ada");
    await type(box(page, "Last name"), "Park");
    await type(box(page, "Email"), "ada@plainui.dev");
    await press(button(page, /^Go on/));
    await press(button(page, /^Click here/));
    await press(page.getByRole("radio", { name: /I agree/ }).or(page.getByRole("checkbox", { name: /I agree/ })).first(), "Space");
    await press(button(page, /^Go on/));
    await press(button(page, /^Send/));
    await asks(page, "Welcome to the studio");

    await open(page, "/parley/f/rules/messages?view=sent");
    await expect(page.getByRole("listitem").filter({ hasText: "ada@plainui.dev" })).toContainText("Welcome,");
    await pick(page, person, "Which emails", /^Did not arrive/);
    const failed = page.getByRole("listitem").filter({ hasText: "fail@example.com" });
    await press(failed.getByRole("button"));
    await expect(page.getByText("This address does not exist.").first()).toBeVisible();
  },

  "start from a template, change its look and undo it": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/templates");
    await type(page.getByRole("searchbox", { name: "Search the templates" }), "party");
    await press(page.getByRole("main").getByRole("button", { name: /Who is coming/ }).first());
    const use = page.getByRole("button", { name: /^Use/ });
    await expect(use.or(button(page, "Publish")).first()).toBeVisible();
    if (await use.isVisible()) await press(use);
    await expect(button(page, "Publish")).toBeVisible();
    await press(page.getByRole("link", { name: "Look", exact: true }));
    const night = page.getByRole("radio", { name: "Night" }).or(button(page, "Night"));
    await press(night, "Space");
    const form = page.getByRole("region", { name: "Your form" }).getByRole("region");
    await expect(form).toHaveCSS("color-scheme", "dark");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(form).toHaveCSS("color-scheme", "light");
  },

  "make a brand kit from a website, and give it to a form": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/brand");
    await press(page.getByRole("link", { name: "New brand kit" }));
    await type(page.getByRole("textbox", { name: "The address of your website" }), "harbourtea");
    await press(button(page, "Find my colours"));
    await expect(page.getByText("Write an address such as example.com.")).toBeVisible();
    await type(page.getByRole("textbox", { name: "The address of your website" }), "harbourtea.com");
    await press(button(page, "Find my colours"));
    await expect(page.getByText("3 colours found in your website.")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Name of the kit" })).toHaveValue("Harbourtea");
    await press(button(page, "Make the kit"));
    await expect(page.getByRole("heading", { name: "Harbourtea", level: 1 })).toBeVisible();
    await type(page.getByRole("textbox", { name: "Add colours" }), "#123456, #f60");
    await press(button(page, "Add"));
    await expect(page.getByRole("list", { name: "Colours of your brand" }).getByRole("listitem")).toHaveCount(5);
    await press(page.getByRole("group", { name: "Background, from your colours" }).getByRole("button", { name: "#123456" }));
    await expect(page.getByText("Hard to read", { exact: true })).toBeVisible();
    await press(page.getByRole("group", { name: "Background, from your colours" }).getByRole("button", { name: "#ff6600" }));
    await pick(page, person, "Show", "Forms");
    await press(page.getByRole("checkbox", { name: /Studio rules/ }), "Space");
    await press(button(page, "Give 1 form this look"));
    await expect(page.getByRole("heading", { name: "1 form uses it" })).toBeFocused();
    await press(page.getByRole("link", { name: "Studio rules" }));
    await expect(page.getByRole("region", { name: "Your form" }).getByRole("region")).toHaveCSS("background-color", "rgb(255, 102, 0)");
  },

  "bring a form up to date with its brand kit": async (page, person) => {
    const { press } = person;
    await jo(page, person, "/parley/f/party/look");
    await expect(page.getByText("Fernhill Studio has changed")).toBeVisible();
    await press(button(page, "Use the new look"));
    await expect(page.getByText("Fernhill Studio has changed")).toHaveCount(0);
    await expect(button(page, "Publish changes")).toBeVisible();
    await pick(page, person, "Look", "Your own");
    await press(button(page, "Take it out"));
    await press(button(page, "Keep it as a brand kit"));
    await person.type(page.getByRole("dialog").getByRole("textbox", { name: "Name" }), "No logo");
    await press(page.getByRole("dialog").getByRole("button", { name: "Keep it" }));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await pick(page, person, "Look", "Looks");
    await expect(button(page, "No logo")).toHaveAttribute("aria-pressed", "true");
  },

  "send answers to a webhook and send a failed one again": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/f/spring/connect");
    await expect(page.getByText("The last one failed")).toBeVisible();
    await press(page.getByRole("button", { name: "What was sent" }).nth(1));
    await press(page.getByRole("button", { name: /^Send (it )?again/ }).first());
    await expect(page.getByText("The last one failed")).toHaveCount(0);
    await press(page.getByRole("button", { name: /^Webhook/ }));
    const dialog = page.getByRole("dialog");
    await type(dialog.getByRole("textbox", { name: "Address" }), "https://example.com/new");
    await press(dialog.getByRole("button", { name: /^Add/ }));
    await expect(page.getByText("https://example.com/new")).toBeVisible();
  },

  "find a form, rename it, move it and delete it": async (page, person) => {
    const { press, type, choose } = person;
    await jo(page, person);
    await type(page.getByRole("searchbox", { name: "Search your forms" }), "rules");
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /After the workshop/ })).toHaveCount(0);
    await press(button(page, "Menu of Studio rules"));
    await choose(page.getByRole("menuitem", { name: "Rename" }));
    const dialog = page.getByRole("dialog", { name: "Rename the form" });
    /* The menu fades out and gives the focus back, which selects the field once more. Nobody types that soon. */
    await settled(page);
    await type(dialog.getByRole("textbox", { name: "Name" }), "House rules");
    await press(dialog.getByRole("button", { name: "Rename" }));
    await press(button(page, "Menu of House rules"));
    await choose(page.getByRole("menuitem", { name: "Move to the bin" }));
    await expect(main.getByRole("link", { name: /House rules/ })).toHaveCount(0);

    await press(main.getByRole("link", { name: "Bin" }));
    await expect(page.getByRole("heading", { name: "Bin" })).toBeVisible();
    await press(button(page, "Delete House rules for good"));
    await press(page.getByRole("alertdialog").getByRole("button", { name: "Delete for good" }));
    await expect(page.getByText("The bin is empty")).toBeVisible();
  },

  "close two forms, put them in the bin and bring them back": async (page, person) => {
    const { press } = person;
    await jo(page, person);
    const main = page.getByRole("main");
    await press(main.getByRole("checkbox", { name: "Pick Wholesale enquiry" }), "Space");
    await press(main.getByRole("checkbox", { name: "Pick Private lesson" }), "Space");
    const bar = page.getByRole("group", { name: "Forms you picked" });
    await expect(bar.getByText("2 picked")).toBeVisible();
    await press(bar.getByRole("button", { name: "Close to answers" }));
    await expect(bar).toHaveCount(0);
    await expect(main.getByRole("listitem").filter({ hasText: "Wholesale enquiry" }).getByText("Closed")).toBeVisible();

    await press(main.getByRole("checkbox", { name: "Pick Wholesale enquiry" }), "Space");
    await press(main.getByRole("checkbox", { name: "Pick Private lesson" }), "Space");
    await press(bar.getByRole("button", { name: "Move to the bin" }));
    await expect(main.getByRole("link", { name: "Wholesale enquiry" })).toHaveCount(0);
    await press(main.getByRole("link", { name: "Bin" }));
    const all = page.getByRole("checkbox", { name: "Pick all 2" });
    /* Chrome takes no name from the words beside it, as they are a status, and the names Playwright works out do not show that. */
    await expect(all).toHaveAttribute("aria-label", "Pick all 2");
    await press(all, "Space");
    await press(page.getByRole("button", { name: "Bring back", exact: true }));
    await expect(page.getByText("The bin is empty")).toBeVisible();
    await press(main.getByRole("link", { name: "All forms" }));
    await expect(main.getByRole("link", { name: "Wholesale enquiry" })).toBeVisible();

    /* The bin was open before, and has to show what came in since. */
    await press(main.getByRole("checkbox", { name: "Pick Wholesale enquiry" }), "Space");
    await press(bar.getByRole("button", { name: "Move to the bin" }));
    await press(main.getByRole("link", { name: "Bin" }));
    await expect(button(page, "Bring back Wholesale enquiry")).toBeVisible();
  },

  "see how it goes and star an answer of any form": async (page, person) => {
    const { press, type, choose } = person;
    await jo(page, person, "/parley/overview");
    const main = page.getByRole("main");
    await expect(main.getByText("Finished answers", { exact: true })).toBeVisible();
    await choose(main.getByRole("radio", { name: "7 days" }));
    await expect(main.getByRole("heading", { name: "Last 7 days" })).toBeVisible();
    await press(main.getByRole("link", { name: "See all" }));
    await expect(main.getByRole("heading", { name: "Answers" })).toBeVisible();
    await type(main.getByRole("searchbox", { name: "Search all answers" }), "glaze only");
    const row = main.getByRole("list", { name: "Latest answers" }).getByRole("listitem").filter({ hasText: "glaze only" });
    await expect(main.getByRole("list", { name: "Latest answers" }).getByRole("listitem").filter({ hasNotText: "glaze only" })).toHaveCount(0);
    const star = row.first().getByRole("button", { name: /^Star/ });
    const was = await star.getAttribute("aria-pressed");
    await press(star);
    await expect(star).toHaveAttribute("aria-pressed", was === "true" ? "false" : "true");
    await press(row.first().getByRole("link"));
    await expect(page).toHaveURL(/\/f\/workshop\/answers\?view=table&answer=/);
  },

  "find a form, a page and what someone said": async (page, person) => {
    const { press, type, choose } = person;
    await jo(page, person);
    await press(button(page, "Search").first());
    const dialog = page.getByRole("dialog", { name: "Search" });
    await type(dialog.getByRole("combobox"), "wholesale");
    await expect(dialog.getByRole("option", { name: /Wholesale enquiry/ }).first()).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/f\/shops\//);

    await open(page, "/parley");
    await settled(page);
    await page.keyboard.press("Control+k");
    await type(dialog.getByRole("combobox"), "glaze only");
    /* The list grows with the answers, and its last line moves with it. A person waits for that before they press. */
    await expect(dialog.getByRole("group", { name: "Answers" })).toBeVisible();
    await settled(page);
    await choose(dialog.getByRole("option", { name: /See everything/ }));
    await expect(page).toHaveURL(/\/search\?q=glaze%20only/);
    await press(page.getByRole("region", { name: "Answers" }).getByRole("link").first());
    await expect(page).toHaveURL(/\/f\/workshop\/answers\?view=table&answer=/);
  },

  "say yes to an invite, and see only what is shared": async (page, person) => {
    const { press, type, choose } = person;
    await jo(page, person, "/parley/settings/workspace");
    await press(page.getByRole("link", { name: "Who sees Shop" }));
    await title(page, "Shop");
    await press(page.getByRole("combobox", { name: "What Theo Lindqvist can do" }));
    await choose(page.getByRole("option", { name: "Can look" }));
    await expect(page.getByRole("combobox", { name: "What Theo Lindqvist can do" })).toHaveText("Can look");

    await open(page, "/parley/join/sam");
    await title(page, "Join Fernhill Studio");
    await press(button(page, "Sign out and go on"));
    await press(button(page, "Join"));
    await expect(page.getByText("Write your name.")).toBeVisible();
    await type(box(page, "Your name"), "Sam Hart");
    await type(page.getByLabel("New password"), "a long password");
    await press(button(page, "Join"));
    await title(page, "Forms");
    await expect(page.getByRole("heading", { name: "Spring class sign-up" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Wholesale enquiry" })).toHaveCount(0);

    /* Someone who may only look. */
    await expect(button(page, "New form")).toHaveCount(0);
    await press(page.getByRole("main").getByRole("link", { name: "Spring class sign-up" }));
    await expect(page).toHaveURL(/\/answers/);
    await expect(button(page, /^Publish/)).toHaveCount(0);
    await open(page, page.url().replace(/answers.*/, "look"));
    await press(button(page, "See the answers"));
    await expect(page).toHaveURL(/\/answers/);
    await open(page, "/parley/plans");
    await expect(page.getByText("An admin takes care of the plan")).toBeVisible();
    await open(page, "/parley/settings/billing");
    await expect(page.getByText("Team", { exact: true }).first()).toBeVisible();
    await expect(button(page, "Change plan")).toHaveCount(0);
  },

  "put a page around a form, and answer the form on it": async (page, person, by) => {
    const { press, type, choose } = person;
    await jo(page, person, "/parley/f/spring/share?view=site");
    await press(page.getByRole("link", { name: "Make a page around this form" }));
    await title(page, "New page");
    await expect(page.getByRole("combobox", { name: "Which form is it for?" })).toHaveText("Spring class sign-up");
    await choose(by === "keyboard" ? page.getByRole("radio", { name: /Something new is coming/ }) : page.getByText("Something new is coming", { exact: true }));
    await press(button(page, "Make the page"));
    await title(page, "Spring class sign-up page");

    /* A part without words holds it back, and opens. */
    const parts = page.getByRole("group", { name: "What is on the page" });
    await press(parts.getByRole("button", { name: /Title and picture/ }));
    await type(parts.getByRole("textbox", { name: "Title" }), " ");
    await press(button(page, "Publish"));
    await expect(page.getByText("Write a title.").first()).toBeVisible();
    await type(parts.getByRole("textbox", { name: "Title" }), "Come and make a bowl");
    await press(button(page, "Publish"));
    await expect(page.getByText("Your page is public")).toBeVisible();

    await pick(page, person, "Show", "Link");
    await expect(page.getByRole("link", { name: "Open it" })).toBeVisible();
    await open(page, (await page.getByRole("link", { name: "Open it" }).getAttribute("href"))!);
    await title(page, "Come and make a bowl");
    /* The page comes first, not the form on it. */
    const form = page.frameLocator("iframe");
    /* Safari draws nothing in a frame before it is on the screen. */
    await page.locator("iframe").scrollIntoViewIfNeeded();
    await expect(form.getByRole("button", { name: "Sign up" })).toBeVisible();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await form.getByRole("button", { name: "Sign up" }).press("Enter");
    await expect(form.getByRole("textbox").first()).toBeFocused();

    /* Another form is a change like any other: people see it once it goes out. */
    await page.goBack();
    await pick(page, person, "Show", "Page");
    await person.pick(page.getByRole("combobox", { name: "The form on it" }), "Private lesson");
    await expect(button(page, "Publish changes")).toBeVisible();
    await press(button(page, "Go back to what people see"));
    await expect(button(page, "Published")).toBeVisible();
  },

  "look up who did what, and how the month goes": async (page, person) => {
    const { press, choose } = person;
    await jo(page, person, "/parley/settings/activity");
    const main = page.getByRole("main");
    await press(main.getByRole("combobox", { name: "Who" }));
    await choose(page.getByRole("option", { name: "Theo Lindqvist" }));
    await expect(main.getByRole("listitem").filter({ hasText: "Mina Okafor" })).toHaveCount(0);
    await expect(main.getByRole("listitem").filter({ hasText: "Theo Lindqvist" }).first()).toBeVisible();
    await press(main.getByRole("combobox", { name: "What" }));
    await choose(page.getByRole("option", { name: "Money" }));
    await press(button(page, "Show everything"));
    await expect(main.getByRole("listitem").filter({ hasText: "Mina Okafor" }).first()).toBeVisible();
    await open(page, "/parley/settings/usage");
    await expect(page.getByRole("img", { name: /added up day by day/ }).or(page.getByLabel(/added up day by day/)).first()).toBeVisible();
    await press(page.getByRole("region", { name: "By form" }).getByRole("link").first());
    await expect(page).toHaveURL(/\/answers/);
  },

  "go to a smaller plan later, a bigger one now, and then stop": async (page, person) => {
    const { press, choose, type } = person;
    await jo(page, person, "/parley/plans");
    await press(button(page, "Change to Studio"));
    await expect(page.getByText("Studio is for one person")).toBeVisible();
    await press(button(page, "Change it"));
    await title(page, "Your change is planned");
    await press(page.getByRole("link", { name: "Go to your plan" }));
    await press(button(page, "Stay as I am"));
    await expect(button(page, "Stay as I am")).toHaveCount(0);

    await press(button(page, "Change seats"));
    await pick(page, person, "Pay by", /Year/);
    await press(button(page, /^Pay \$/));
    await title(page, "You are on Team");
    await press(page.getByRole("link", { name: "Go to your plan" }));
    await press(button(page, /^Open invoice/).first());
    await expect(page.getByRole("cell", { name: "Left of Team" })).toBeVisible();
    await press(page.getByRole("link", { name: "Plan and billing" }));

    await press(button(page, "Cancel plan"));
    await title(page, "Cancel Team");
    await choose(page.getByRole("radio", { name: "I will come back" }));
    await type(box(page, "Anything else?"), "See you in spring");
    await press(button(page, "Cancel the plan"));
    await title(page, /^Team ends on/);
    await press(page.getByRole("link", { name: "Back to the settings" }));
    await press(button(page, "Keep my plan"));
    await expect(button(page, "Cancel plan")).toBeVisible();
  },

  "invite someone, make a key and turn on the second step": async (page, person) => {
    const { press, type } = person;
    await jo(page, person, "/parley/settings/people");
    await press(button(page, "Invite people"));
    const dialog = page.getByRole("dialog");
    await type(dialog.getByRole("textbox", { name: "Email addresses" }), "nora@example.com");
    await press(dialog.getByRole("button", { name: /^(Send|Invite)/ }));
    await expect(page.getByText("5 of 5 seats used")).toBeVisible();

    await open(page, "/parley/settings/keys");
    await press(button(page, "New key"));
    await type(dialog.getByRole("textbox", { name: "Name" }), "Reports");
    await press(dialog.getByRole("button", { name: /^Make/ }));
    await expect(dialog.getByText(/^plain_sample_/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByText("Reports", { exact: true })).toBeVisible();

    await open(page, "/parley/settings/security");
    await press(button(page, "Turn on"));
    await type(dialog.getByRole("textbox", { name: "Code from the app" }), "246810");
    await press(dialog.getByRole("button", { name: /^Turn/ }));
    const codes = page.getByRole("list", { name: "Spare codes" }).getByRole("listitem");
    await expect(codes).toHaveCount(8);
    const [spare] = await codes.allTextContents();
    /* They are shown once, so a stray key does not take them away. */
    await page.keyboard.press("Escape");
    await expect(codes).toHaveCount(8);
    await press(dialog.getByRole("button", { name: "I kept them" }));
    await expect(button(page, "Turn off")).toBeVisible();

    /* The password alone is not enough any more. */
    const signIn = async () => {
      await account(page, person, "Sign out");
      await expect(page).toHaveURL(/sign-in/);
      await type(box(page, "Email"), "jo@example.com");
      await press(button(page, "Continue with email"));
      await type(box(page, "Password"), "a long password");
      await press(button(page, "Log in"));
    };
    await open(page, "/parley");
    await signIn();
    await title(page, "Write the code");
    await type(box(page, "Code from the app"), "404404");
    await press(button(page, "Log in"));
    await expect(page.getByText(/^That code is not right/)).toBeVisible();
    await open(page, "/parley");
    await expect(page).toHaveURL(/sign-in/);
    await type(box(page, "Email"), "jo@example.com");
    await press(button(page, "Continue with email"));
    await type(box(page, "Password"), "a long password");
    await press(button(page, "Log in"));
    await press(button(page, "I don't have my phone"));
    await type(box(page, "Spare code"), spare);
    await press(button(page, "Log in"));
    await title(page, "Forms");
    await signIn();
    await type(box(page, "Code from the app"), "246810");
    await press(button(page, "Log in"));
    await title(page, "Forms");

    /* A new password needs the code too, and there is no way back to a link that was used. */
    await account(page, person, "Sign out");
    await expect(box(page, "Email")).toBeVisible();
    await open(page, "/parley/sign-in?step=new-password");
    await type(box(page, /password/i), "a Long passw0rd!");
    await press(button(page, "Save password"));
    await title(page, "Write the code");
    await press(button(page, "Log in with another account"));
    await expect(box(page, "Email")).toBeVisible();
  },

  "find help, ask for more, and see what is new": async (page, person) => {
    const { press, type } = person;
    await jo(page, person);
    await account(page, person, "Help");
    await title(page, "Help");
    /* The page starts over when the menu leads to it again. */
    await type(page.getByRole("searchbox", { name: "Search the help" }), "zebra");
    await expect(page.getByText('Nothing about "zebra"')).toBeVisible();
    await account(page, person, "Help");
    await expect(page.getByRole("heading", { name: "Get answers" })).toBeVisible();
    await type(page.getByRole("searchbox", { name: "Search the help" }), "spare phone");
    await expect(page.getByText("One answer")).toBeVisible();
    await press(page.getByRole("link", { name: /^Ask for a code when you sign in/ }));
    await title(page, "Ask for a code when you sign in");
    await press(button(page, "No"));
    await press(button(page, "Write to us"));
    const dialog = page.getByRole("dialog");
    await expect(box(page, "What is it about?")).toHaveValue("Ask for a code when you sign in");
    await type(box(page, "Your question"), "This one will fail");
    await press(dialog.getByRole("button", { name: "Send" }));
    await expect(dialog.getByText("It was not sent. Try again.")).toBeVisible();
    await type(box(page, "Your question"), "I lost my phone");
    await press(dialog.getByRole("button", { name: "Send" }));
    await expect(dialog).toBeHidden();

    await account(page, person, /^What is new/);
    await title(page, "What is new");
    await expect(page.getByText("Not seen yet").first()).toBeVisible();
    /* Read once, it is not new any more. */
    await account(page, person, "Help");
    await title(page, "Help");
    await account(page, person, /^What is new/);
    await expect(page.getByRole("heading", { name: "Put a page around a form" })).toBeVisible();
    await expect(page.getByText("Not seen yet")).toHaveCount(0);

    await open(page, "/parley/nowhere");
    await title(page, "There is no page here");
    await press(page.getByRole("link", { name: "Go to your forms" }));
    await title(page, "Forms");
  },

  "change the plan with a card that is refused and one that works": async (page, person) => {
    const { press, type } = person;
    /* The free account that is over its limit. */
    await jo(page, person, "/parley/plans", "full@example.com");
    await press(button(page, "Get Studio"));
    await title(page, "Get Studio");
    await type(box(page, "Card number"), "4000000000000002");
    await type(box(page, "Expires"), "0831");
    await type(box(page, "Security code"), "123");
    await type(box(page, "Name on the card"), "Jo Reyes");
    await press(button(page, /^Pay \$/));
    await expect(page.getByRole("alert").first()).toBeVisible();
    await type(box(page, "Card number"), "4242424242424242");
    await press(button(page, /^Pay \$/));
    await title(page, "You are on Studio");
    await press(page.getByRole("link", { name: "Go to your forms" }));
    await title(page, "Forms");
  },
}, touchedProduct("parley"));

test("the shortcuts open with a key, and not over a question", async ({ page }) => {
  await jo(page, PEOPLE.keyboard(page));
  await page.keyboard.press("Control+/");
  await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a page that was open all day does not put an old report back", async ({ page, context }) => {
  await jo(page, PEOPLE.pointer(), "/parley/f/workshop/build");
  const other = await context.newPage();
  await visit(other, "/parley/f/workshop/report");
  const link = other.getByRole("switch", { name: /^Anyone with the link/ });
  await expect(link).toBeChecked();
  /* The first page hears nothing, as if it was asleep. */
  await page.evaluate(() => window.addEventListener("storage", (event) => event.stopImmediatePropagation(), { capture: true }));
  await link.click();
  await expect(other.getByRole("banner").getByRole("status")).toHaveText(/^Saved/);
  await page.getByRole("textbox", { name: "Name of the form" }).fill("After every workshop");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("banner").getByRole("status")).toHaveText(/^Saved/);
  await visit(other, "/parley/report/k3v8q1zt6mwa");
  await expect(other.getByRole("heading", { name: "There is no report here" })).toBeVisible();
});

test("a column follows the pointer while its line is dragged", async ({ page }) => {
  await jo(page, PEOPLE.pointer(), "/parley/f/workshop/answers?view=table");
  await button(page, "Columns").click();
  const lines = page.getByRole("dialog").getByRole("listitem");
  await settled(page);
  const [from, to] = [(await lines.nth(0).getByTitle("Drag to move").boundingBox())!, (await lines.nth(2).boundingBox())!];
  await page.mouse.move(from.x + 8, from.y + 20);
  await page.mouse.down();
  for (const n of [1, 2, 3, 4]) await page.mouse.move(from.x + 8, from.y + 20 + ((to.y - from.y) * n) / 4 + 6);
  await page.mouse.move(from.x + 200, to.y + 24);
  await page.mouse.up();
  await expect(lines.nth(2)).toContainText("How was the day?");
  await page.mouse.move(from.x + 8, from.y + 20);
  await expect(lines.nth(2)).toContainText("How was the day?");
});

/* No machine that runs this has a microphone, so a quiet tone stands in for one. */
test("a voice is recorded, played back and sent", async ({ page, browserName }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext();
      const out = context.createMediaStreamDestination();
      const tone = context.createOscillator();
      tone.connect(out);
      tone.start();
      return out.stream;
    };
  });
  await jo(page, PEOPLE.pointer(), "/parley/templates");
  await page.getByRole("button", { name: /Tell your story/ }).first().click();
  await button(page, "Start").click();
  const records = await page.evaluate(async () => {
    try {
      return !!new MediaRecorder(await navigator.mediaDevices.getUserMedia({ audio: true }));
    } catch {
      return false;
    }
  });
  await button(page, "Start recording").click();
  if (!records) {
    /* Safari's engine on Linux can't record. A Mac and an iPhone can. Someone it can't record for sends a file, as in the next test. */
    expect(browserName).toBe("webkit");
    await expect(page.getByText(/^The microphone is blocked or not there/)).toBeVisible();
    await expect(page.getByLabel("Or choose a file")).toBeEnabled();
    return;
  }
  await expect(page.getByText(/^Recording, 1:5\d left/)).toBeVisible();
  await button(page, "Stop").click();
  await expect(page.locator("audio[aria-label='Your recording']")).toBeVisible();
  await button(page, "Next").click();
  await asks(page, /Will you show us/);
});

test("a blocked microphone says so, and a file works too", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("No", "NotAllowedError"));
  });
  await jo(page, PEOPLE.pointer(), "/parley/templates");
  await page.getByRole("button", { name: /Tell your story/ }).first().click();
  await button(page, "Start").click();
  await button(page, "Start recording").click();
  await expect(page.getByText(/^The microphone is blocked/)).toBeVisible();
  await page.getByLabel("Or choose a file").setInputFiles({ name: "memo.webm", mimeType: "audio/webm", buffer: Buffer.from("no sound") });
  /* It is no sound, so its name stands there. */
  await expect(page.getByText("memo.webm")).toBeVisible();
});

test("a picture of your own goes on a choice, and one that is missing leaves no hole", async ({ page }) => {
  await page.route("**/samples/parley/**", (route) => route.fulfill({ contentType: "image/webp", body: "no photo" }));
  await jo(page, PEOPLE.pointer(), "/parley/to/spring-class");
  await title(page, "Save your place");
  await expect(page.getByRole("main").locator("img")).toHaveCount(0);
  await expect(page.locator("[data-lost]").locator("..")).toBeHidden();

  await open(page, "/parley/f/spring/build");
  await button(page, "Add a question").first().click();
  await page.getByRole("dialog", { name: "Add a question" }).getByRole("button", { name: /^Pictures/ }).click();
  await button(page, "Picture of choice 1").click();
  const field = page.locator("input[type=file]");
  await field.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("no picture") });
  await expect(page.getByText("Pick a picture, such as a JPEG or a PNG.")).toBeVisible();
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200"><rect width="2400" height="1200" fill="#aa2255"/></svg>';
  await field.setInputFiles({ name: "wide.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg) });
  const picture = button(page, "Picture of choice 1").locator("img");
  await expect(picture).toHaveAttribute("src", /^data:image\/jpeg/);
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([1200, 600]);
});

test("a logo becomes a brand kit in its colours", async ({ page }) => {
  await jo(page, PEOPLE.pointer(), "/parley/brand/new");
  await page.getByRole("radio", { name: "Logo" }).click();
  const field = page.getByLabel("Pick a logo");
  await field.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("no logo") });
  await expect(page.getByText("Pick a picture, such as a PNG or an SVG.")).toBeVisible();
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><rect width="60" height="40" fill="#aa2255"/><rect x="60" width="20" height="40" fill="#224466"/></svg>';
  await field.setInputFiles({ name: "logo.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg) });
  await expect(page.getByText("2 colours found in your logo.")).toBeVisible();
  await expect(page.getByRole("radio", { name: "#aa2255" })).toBeChecked();
  await button(page, "Make the kit").click();
  await expect(page.getByText("Give it a name.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name of the kit" })).toBeFocused();
  await page.keyboard.type("Berry");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Berry", level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "A form with this look" }).getByRole("img", { name: "Berry" })).toBeVisible();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("img", { name: "Berry" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Menu of Berry" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await button(page, "Delete the kit").click();
  await expect(page.getByRole("heading", { name: "Brand kits" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Berry" })).toHaveCount(0);
});

test("the keys 1 and 0 give a 10", async ({ page }) => {
  await jo(page, PEOPLE.pointer());
  await page.evaluate(() => {
    for (const [key, text] of Object.entries(localStorage)) {
      if (!text.includes('"spring-class"')) continue;
      const kept = JSON.parse(text, (_, value) =>
        value?.slug === "spring-class" ? { ...value, live: { ...value.live, welcome: null, questions: [{ id: "a", kind: "scale", title: "How likely?", min: 0, max: 10 }, { id: "b", kind: "text", title: "You said {{a}}" }] } } : value,
      );
      localStorage.setItem(key, JSON.stringify(kept));
    }
  });
  await open(page, "/parley/to/spring-class");
  await asks(page, /How likely\?/);
  await page.keyboard.press("1");
  await page.keyboard.press("0");
  await asks(page, /You said 10/);
});

/* Every page of the app, for what a machine can see and for words that are cut off on a narrow phone. */
const PAGES = [
  "", "/overview", "/answers", "/search", "/search?q=glaze", "/bin", "/templates", "/connections", "/brand", "/brand/new", "/brand/k/kit-studio", "/brand/k/kit-studio?view=forms", "/contacts", "/contacts?group=shops", "/contacts/import", "/contacts/fields", "/contacts/p/contact-5", "/automations", "/automations/new", "/automations/a/after-class", "/automations/a/after-class?view=people", "/automations/a/after-class?view=numbers", "/new", "/plans", "/checkout?plan=studio", "/spaces/shop", "/plans/change?plan=studio", "/plans/cancel", "/invoices/P-1042", "/join/sam", "/join/used", "/pages", "/pages/new", "/pages/p/page-spring", "/pages/p/page-spring?view=link", "/pages/p/page-spring?view=numbers", "/pages/p/gone", "/page/spring", "/page/gone", "/help", "/help?q=email", "/help/first-form", "/help/gone", "/news", "/nowhere", "/f/gone/build",
  ...["you", "workspace", "people", "notifications", "billing", "usage", "activity", "addresses", "keys", "security", "data"].map((one) => `/settings/${one}`),
  ...["build", "look", "messages", "messages?view=news", "messages?view=words", "messages?view=sent", "share", "share?view=emails", "share?view=site", "share?view=who", "share?view=card", "connect", "translate", "versions", "check", "answers", "answers?view=stops", "answers?view=table", "preview"].map((one) => `/f/spring/${one}`),
  ...["report", ...["compare", "time", "topics", "spam"].map((view) => `answers?view=${view}`)].map((one) => `/f/workshop/${one}`), "/report/k3v8q1zt6mwa",
  "/f/rules/check", "/to/spring-class", "/to/spring-class?_lang=es", "/to/what-next", "/to/wholesale", "/to/private-lesson", "/f/lesson/build", "/to/know-your-clay", "/f/shops/logic", "/f/quiz/logic?view=quiz", "/f/clay/logic?view=quiz", "/f/quiz/answers?view=quiz", ...["variables", "link"].map((view) => `/f/party/logic?view=${view}`), "/f/lesson/answers",
];
for (const [name, view] of [["light", SIZES.desktop], ["dark", { width: 320, height: 640 }]] as const) {
  test.describe(`every page, ${name}`, () => {
    test.use({ viewport: view, contextOptions: { reducedMotion: "reduce" } });
    test("is easy to read and use", async ({ page, browserName }) => {
      test.setTimeout(120_000);
      await mode(page, name);
      await jo(page, PEOPLE.pointer());
      const wrong: string[] = [];
      for (const path of PAGES) {
        await open(page, `/parley${path}`);
        await expect(page.getByRole("main").first()).toBeVisible();
        await settled(page);
        if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wrong.push(`${path} is wider than the window`);
        /* The scan sees the same in every engine. */
        if (browserName !== "chromium") continue;
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).disableRules(["label-content-name-mismatch", "target-size"]).analyze();
        for (const { id, nodes } of violations) for (const node of nodes) wrong.push(`${path} ${id} ${node.target.join(" ")} ${node.any[0]?.message ?? ""}`);
      }
      expect(wrong).toEqual([]);
    });
  });
}
