import type { FormLandingContent, FormLandingSection } from "@/lib/form-landing"

/* Pages to start from. The words are examples: change them to yours. */
const part = (id: string, section: Record<string, unknown>) => ({ id, ...section }) as FormLandingSection
const items = (...all: [string, string][]) => all.map(([title, text], n) => ({ id: `i${n}`, title, text }))
type Idea = { id: string; name: string; about: string; content: FormLandingContent }

export const LANDING_IDEAS: Idea[] = [
  {
    id: "event",
    name: "Sign up for something",
    about: "A class, an event or a course, with what to expect.",
    content: {
      sections: [
        part("top", { kind: "top", title: "Spend an evening making something", text: "Two hours, a small group, and everything you need on the table.", button: "Save your place", picture: "/samples/parley/clay.webp", alt: "Hands shaping clay" }),
        part("points", { kind: "points", title: "What you get", items: items(["A small group", "Eight places, so there is time for you."], ["All materials", "Tools, clay and an apron are here."], ["Something to keep", "Pick up what you made two weeks later."]) }),
        part("form", { kind: "form", title: "Save your place" }),
        part("questions", { kind: "questions", title: "Good to know", items: items(["Do I need to know anything?", "No. Most people come for the first time."], ["What if I can't come?", "Tell us two days before, and you come another day."]) }),
      ],
    },
  },
  {
    id: "ask",
    name: "Ask for a price",
    about: "What you do for whom, then the questions you need.",
    content: {
      sections: [
        part("top", { kind: "top", title: "Tell us what you need", text: "Answer a few questions, and get a price within two days.", button: "Ask for a price" }),
        part("form", { kind: "form" }),
        part("points", { kind: "points", title: "How it goes", items: items(["You tell us", "It takes about two minutes."], ["We write back", "With a price and a day."], ["You decide", "Nothing is fixed until you say yes."]) }),
      ],
      foot: "Your name, your street, your town",
    },
  },
  {
    id: "opinion",
    name: "Ask what people think",
    about: "Why you ask and what you do with it. Short.",
    content: {
      sections: [
        part("top", { kind: "top", title: "Help us make it better", text: "Three minutes of your time change what we do next.", button: "Start", picture: "/samples/parley/jars.webp", alt: "Clay jars beside each other" }),
        part("words", { kind: "words", title: "What happens with your answers", text: "We read every one. Nobody outside our team sees your name, and we tell you what we changed." }),
        part("form", { kind: "form" }),
      ],
    },
  },
  {
    id: "news",
    name: "Something new is coming",
    about: "One picture, one promise, and a place on the list.",
    content: {
      sections: [
        part("top", { kind: "top", title: "Our new shop opens soon", text: "Leave your address, and be the first to know when.", button: "Tell me when" }),
        part("picture", { kind: "picture", picture: "/samples/parley/mugs.webp", alt: "Cups on a table" }),
        part("form", { kind: "form", title: "Get on the list" }),
      ],
    },
  },
  { id: "empty", name: "Only a title and the form", about: "Start small, and add your own parts.", content: { sections: [part("top", { kind: "top", title: "Your title", text: "Say in one line what this is about.", button: "Start" }), part("form", { kind: "form" })] } },
]
