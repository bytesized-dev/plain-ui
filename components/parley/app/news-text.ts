import type { FormNews } from "@/lib/form-help"
import { NEWS_DAY } from "@/components/parley/app/news-day"
import { paths } from "@/components/parley/app/paths"

/* What is new in the app, for the people who use it. Write yours here. The first one is from NEWS_DAY. */
export const NEWS: FormNews[] = [
  { id: "pages", date: NEWS_DAY, kind: "new", title: "Put a page around a form", text: "Say what it is about first, with a picture, points and answers to what people ask. Then see if it helps.", picture: "/samples/parley/bowl.webp", go: { label: "Make a page", href: paths.landingStart() } },
  { id: "spaces", date: "2026-12-10", kind: "new", title: "Say who sees a space", text: "Keep forms to a few people, who change them or only look.", go: { label: "See your spaces", href: paths.settings("workspace") } },
  { id: "search", date: "2026-12-02", kind: "better", title: "One search for everything", text: "It finds a form, a question, a person and what someone said. Press Ctrl and K, or the button in the panel." },
  { id: "kits", date: "2026-11-20", kind: "new", title: "Brand kits", text: "Give us your website, and we make a look from its logo and colours. Use it on every form.", picture: "art:tiles", go: { label: "Make a brand kit", href: paths.kitStart } },
  { id: "languages", date: "2026-11-06", kind: "new", title: "Ask in more than one language", text: "People read the form in the language of their browser, and you read the answers together." },
  { id: "automations", date: "2026-10-22", kind: "new", title: "Emails that go out by themselves", text: "Pick what starts one, add emails, waits and checks, and try it with someone first.", picture: "/samples/parley/pier.webp", go: { label: "See the ideas", href: paths.automationIdeas } },
  { id: "table", date: "2026-10-08", kind: "better", title: "A faster table of answers", text: "Pick your columns, save a view, and go through a long list without a wait." },
]
