import { contrast, nameIn, readableOn, type FormContent, type FormTheme } from "@/lib/form-model"

/* Looks at a form the way people do who hear it, zoom in, or use only a keyboard. The app takes care of the rest: labels, focus, errors and order. */

/** "must": someone can't answer it. "should": it is harder than it has to be. */
export type FormFinding = { id: string; about: string; level: "must" | "should"; title: string; why: string; /** The whole form with this put right, when a machine can do that. */ fixed?: FormContent }
/** What was looked at. Without a finding it is fine. */
export type FormCheck = { id: string; name: string; findings: FormFinding[] }

const VAGUE = /^(click( here)?|here|press( here)?|more|read more|link|go)[.!]?$/i
const LONG = 140

export function checkForm(content: FormContent): FormCheck[] {
  const { theme, questions, endings, welcome } = content
  const find = (check: string, about: string, level: FormFinding["level"], title: string, why: string, fixed?: FormContent): FormFinding => ({ id: `${check}-${about || "form"}-${title}`, about, level, title, why, ...(fixed && { fixed }) })
  const number = (id: string) => `Question ${questions.findIndex((one) => one.id === id) + 1}`
  const paint = (part: "ink" | "answer" | "button", least: number, title: string, why: string) => (contrast(theme[part], theme.page) < least ? [find("colours", "", part === "button" ? "should" : "must", title, why, { ...content, theme: { ...theme, [part]: readableOn(theme[part], theme.page, least) } as FormTheme })] : [])
  const parts = [...(welcome ? [{ id: "welcome", ...welcome }] : []), ...questions, ...endings]
  const loud = (text: string) => text.length > 12 && /\p{Lu}/u.test(text) && text === text.toUpperCase()

  return [
    {
      id: "colours", name: "Colours are easy to read",
      findings: [
        ...paint("ink", 4.5, "The questions are too faint", "People who don't see well can't read them on this background."),
        ...paint("answer", 4.5, "The answers are too faint", "What someone types is hard to read on this background."),
        ...paint("button", 3, "The button is hard to find", "It is close to the colour of the page."),
      ],
    },
    {
      id: "names", name: "Every part has words",
      findings: questions.flatMap((one) => [
        ...(one.title.trim() ? [] : [find("names", one.id, "must", `${number(one.id)} has no words`, "Someone who listens to the page does not know what to answer.")]),
        ...(one.options?.some((option) => !option.label.trim()) ? [find("names", one.id, "must", `A choice of question ${questions.indexOf(one) + 1} has no words`, "A picture alone can't be read out. Say what is on it.")] : []),
        ...(one.rows?.some((row) => !row.label.trim()) ? [find("names", one.id, "must", `A line of question ${questions.indexOf(one) + 1} has no words`, "Someone who listens does not know what they answer there.")] : []),
        ...(one.kind === "tick" && !one.label?.trim() ? [find("names", one.id, "must", `The box of question ${questions.indexOf(one) + 1} has no words`, "Say what it means to tick it.")] : []),
      ]).concat(endings.filter((one) => !one.title.trim()).map((one) => find("names", one.id, "should", "An ending has no words", "Nobody hears that they are done."))),
    },
    {
      id: "speech", name: "Nobody has to speak or show their face",
      findings: questions.filter((one) => one.required && (one.kind === "voice" || one.kind === "video")).map((one) => find("speech", one.id, "must", `${number(one.id)} needs a recording`, "Not everyone can speak or be on video. Let people skip it, or ask in writing too.", { ...content, questions: questions.map((other) => (other === one ? { ...one, required: false } : other)) })),
    },
    {
      id: "buttons", name: "Buttons say what they do",
      findings: [
        ...questions.filter((one) => one.button && VAGUE.test(one.button.trim())).map((one) => find("buttons", one.id, "should", `The button of question ${questions.indexOf(one) + 1} says “${one.button!.trim()}”`, "Read out alone, it does not say what happens.")),
        ...(welcome && VAGUE.test(welcome.button.trim()) ? [find("buttons", "welcome", "should", `The first button says “${welcome.button.trim()}”`, "Read out alone, it does not say what happens.")] : []),
        ...endings.filter((one) => one.button && VAGUE.test(one.button.label.trim())).map((one) => find("buttons", one.id, "should", `The button of an ending says “${one.button!.label.trim()}”`, "Read out alone, it does not say where it goes.")),
      ],
    },
    {
      id: "short", name: "Questions are short",
      findings: questions.filter((one) => nameIn(one.title, content).length > LONG).map((one) => find("short", one.id, "should", `${number(one.id)} is long`, `It has ${nameIn(one.title, content).length} letters. Ask one thing, and put the rest in the text under it.`)),
    },
    {
      id: "loud", name: "No text is all in capitals",
      findings: parts.filter((one) => loud(one.title) || loud(one.text ?? "")).map((one) => find("loud", one.id, "should", `“${nameIn(loud(one.title) ? one.title : one.text!, content).slice(0, 40)}” is all in capitals`, "Capitals are slower to read, and can be read out letter by letter.")),
    },
    {
      id: "choice", name: "Lists are not too long",
      findings: questions.filter((one) => one.kind !== "dropdown" && (one.options?.length ?? 0) > 12).map((one) => find("choice", one.id, "should", `${number(one.id)} has ${one.options!.length} choices in a row`, "By keyboard that is a long way. A list that opens can be searched.", one.kind === "choice" && !one.many && !one.other && !one.none ? { ...content, questions: questions.map((other) => (other === one ? { ...one, kind: "dropdown" as const } : other)) } : undefined)),
    },
    {
      id: "way", name: "People know how far they are",
      findings: !content.progress && questions.length > 5 ? [find("way", "", "should", "There is no bar", `The form has ${questions.length} questions, and nothing says how many are left.`, { ...content, progress: true })] : [],
    },
  ]
}
