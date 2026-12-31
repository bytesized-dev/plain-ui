import { emptyContent, zoneHere, type FormAct, type FormContent, type FormKind, type FormQuestion, type FormTest } from "@/lib/form-model"
import { themeOf } from "@/components/parley/app/themes"

export type ParleyTemplate = { id: string; name: string; about: string; group: string; /** For the search. */ words: string; minutes: number; content: FormContent }

const ask = (id: string, kind: FormKind, title: string, more: Partial<FormQuestion> = {}): FormQuestion => ({ id, kind, title, ...more })
const options = (...labels: string[]) => ({ options: labels.map((label, n) => ({ id: `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 20)}-${n}`, label })) })
const rule = (about: string, is: "is" | "not" | "over" | "under", value: string, goTo: string) => [{ id: `rule-${about}-${goTo}`, match: "all" as const, tests: [{ about, is, value }], goTo }]
const form = (theme: string, more: Partial<FormContent>): FormContent => ({ ...emptyContent(), theme: themeOf(theme), ...more })
const act = (does: FormAct["does"], about: string, value: string, tests: FormTest[] = []): FormAct => ({ id: `act-${does}-${about}-${value}-${tests[0]?.value ?? ""}`, match: "all", tests, does, about, value })
const thanks = (title: string, text: string) => [{ id: "thanks", title, text }]

export const TEMPLATE_GROUPS = ["Hear back", "Sign people up", "Win work", "Run a team", "Have fun"]

/* Forms to start from. All of the words are ours, so change what you like. */
export const TEMPLATES: ParleyTemplate[] = [
  {
    id: "after-purchase", name: "After a purchase", about: "Find out what nearly stopped someone from buying.", group: "Hear back", words: "customer feedback satisfaction shop order", minutes: 2,
    content: form("plum", {
      welcome: { title: "How did we do?", text: "Four short questions about your order. It takes two minutes.", button: "Tell us" },
      questions: [
        ask("easy", "scale", "How easy was it to find what you wanted?", { required: true, min: 1, max: 5, low: "Hard", high: "Easy" }),
        ask("doubt", "choice", "What nearly stopped you?", { many: true, other: true, ...options("The price", "Delivery time", "Not enough pictures", "I was not sure it would fit", "Nothing") }),
        ask("again", "scale", "How likely are you to buy from us again?", { required: true, min: 0, max: 10, low: "Not likely", high: "Very likely", rules: rule("again", "under", "7", "why"), next: "liked" }),
        ask("why", "long", "What would have to change?", { text: "One thing is enough.", next: "thanks" }),
        ask("liked", "long", "What did you like best?"),
      ],
      endings: thanks("Thank you", "We read every answer, and the next order will be better for it."),
    }),
  },
  {
    id: "product-ask", name: "What to build next", about: "Let the people who use it put your ideas in order.", group: "Hear back", words: "product roadmap feature survey research", minutes: 3,
    content: form("harbour", {
      welcome: { title: "Help us pick what comes next", text: "You know best what slows you down.", button: "Start" },
      questions: [
        ask("often", "choice", "How often do you use it?", { required: true, ...options("Every day", "A few times a week", "A few times a month", "I stopped"), rules: rule("often", "is", "i-stopped-3", "stopped") }),
        ask("order", "rank", "Put these in order", { text: "The one that would help you most goes first.", ...options("Work offline", "Share with a client", "A faster search", "Repeat a task") }),
        ask("last", "long", "Think of the last time it got in your way. What happened?", { next: "talk" }),
        ask("stopped", "long", "What made you stop?", { required: true }),
        ask("talk", "yesno", "Can we call you about it for 15 minutes?", { rules: rule("talk", "is", "false", "thanks") }),
        ask("mail", "email", "Where can we reach you?", { required: true }),
      ],
      endings: thanks("That helps a lot", "We share what we pick with everyone who answered."),
    }),
  },
  {
    id: "workshop", name: "After a workshop", about: "Hear what people took home, while they still remember it.", group: "Hear back", words: "event course class feedback training", minutes: 2,
    content: form("kiln", {
      questions: [
        ask("stars", "rating", "How was the day?", { required: true, max: 5 }),
        ask("parts", "grid", "And the parts of it?", { rows: [{ id: "pace", label: "The pace" }, { id: "help", label: "Help when I was stuck" }, { id: "room", label: "The room" }], ...options("Not good", "Fine", "Great") }),
        ask("home", "text", "One thing you will use at home"),
        ask("more", "long", "Anything we should do differently?"),
      ],
      endings: thanks("See you next time", "Your notes go straight to the person who taught it."),
    }),
  },
  {
    id: "story", name: "Tell your story", about: "Hear it in their own voice, or see it on video.", group: "Hear back", words: "testimonial review voice video record interview", minutes: 2,
    content: form("sunrise", {
      welcome: { title: "How did it go?", text: "Say it out loud, it is faster than writing. Two minutes are plenty.", button: "Start" },
      questions: [
        ask("say", "voice", "What was different after it?", { required: true, max: 120, text: "Start anywhere. You can do it again before you send it." }),
        ask("show", "video", "Will you show us what you made?", { max: 60 }),
        ask("name", "text", "Which name can we put under it?", { placeholder: "Ada, Lisbon" }),
        ask("may", "tick", "And may we share it?", { joined: true, label: "Yes, you can put this on your website" }),
      ],
      endings: thanks("Thank you, {{name}}", "We listen to every one of them."),
    }),
  },
  {
    id: "class-signup", name: "Class sign-up", about: "Names, a date and what people need, before the day.", group: "Sign people up", words: "registration course event booking register", minutes: 3,
    content: form("meadow", {
      welcome: { title: "Save your place", text: "Twelve places a class. We write back the same day.", button: "Sign up" },
      questions: [
        ask("who", "contact", "Who is coming?", { required: true, parts: ["first", "last", "email", "phone"] }),
        ask("class", "dropdown", "Which class?", { required: true, ...options("Saturday morning", "Saturday afternoon", "Tuesday evening", "Thursday evening") }),
        ask("level", "choice", "Have you done this before, {{who}}?", { required: true, ...options("Never", "Once or twice", "I do it often") }),
        ask("needs", "long", "Anything we should know?", { text: "Such as an allergy, or a chair you need." }),
        ask("rules", "consent", "Can we keep these details until the class is over?", { required: true, text: "We use them for this class only, and delete them after it." }),
      ],
      endings: thanks("Your place is saved", "Look for our email. It says where to be and what to bring."),
    }),
  },
  {
    id: "private-lesson", name: "Book and pay", about: "A time that is free, a signature and a deposit, in one go.", group: "Sign people up", words: "appointment booking payment deposit signature waiver lesson session calendar", minutes: 3,
    content: form("harbour", {
      welcome: { title: "An hour at the wheel, only for you", text: "Pick a time and pay the deposit. The rest is due on the day.", button: "Pick a time" },
      questions: [
        ask("time", "booking", "When would you like to come?", { required: true, times: { minutes: 60, days: [2, 3, 4, 6], from: "10:00", to: "18:00", zone: zoneHere() } }),
        ask("who", "contact", "Who are you?", { required: true, parts: ["first", "last", "email"] }),
        ask("people", "slider", "How many of you will come?", { required: true, min: 1, max: 6, step: 1 }),
        ask("gift", "tick", "Is it a present?", { joined: true, label: "Yes, please don't write to them before the day" }),
        ask("rules", "signature", "The kiln is hot and the wheel turns. Please sign that you know.", { required: true, text: "You are here at your own risk, and you listen when we say stop." }),
        ask("deposit", "payment", "The deposit", { required: true, price: 2500, currency: "USD", text: "You get it back until two days before." }),
      ],
      endings: thanks("See you then, {{who}}", "It is on our calendar: {{time}}. Wear something that can get dirty."),
    }),
  },
  {
    id: "waiting-list", name: "Waiting list", about: "Know who wants it before you build it.", group: "Sign people up", words: "launch early access beta interest list", minutes: 1,
    content: form("night", {
      welcome: { title: "Be there first", text: "Leave your email and we will write once, when it opens.", button: "Join the list" },
      questions: [
        ask("mail", "email", "Where should we write?", { required: true }),
        ask("for", "choice", "What would you use it for?", { other: true, ...options("My own work", "A client", "My team", "I'm only curious") }),
        ask("now", "text", "What do you use today?"),
      ],
      endings: [{ id: "thanks", title: "You are on the list", text: "We will write when the doors open. Not before." }],
    }),
  },
  {
    id: "party", name: "Who is coming", about: "Yes, no, and what everyone eats.", group: "Sign people up", words: "rsvp party wedding event invitation guests", minutes: 1,
    content: form("sunrise", {
      welcome: { title: "Will you be there?", text: "Tell us before the week is over, so there is enough cake.", button: "Answer" },
      questions: [
        ask("name", "text", "What is your name?", { required: true }),
        ask("yes", "yesno", "Can you make it, {{name}}?", { required: true, rules: rule("yes", "is", "false", "pity") }),
        ask("count", "number", "How many of you?", { required: true, min: 1, max: 6 }),
        ask("food", "choice", "What do you eat?", { many: true, ...options("Everything", "No meat", "No animal products", "No gluten", "No nuts") }),
        ask("song", "text", "A song that gets you dancing"),
      ],
      endings: [{ id: "thanks", title: "See you there, {{name}}", text: "We can't wait." }, { id: "pity", title: "What a pity", text: "We will miss you, and keep you some cake." }],
    }),
  },
  {
    id: "project", name: "New project", about: "All you need to say yes or no to new work.", group: "Win work", words: "client brief quote lead freelance agency contact", minutes: 4,
    content: form("letter", {
      welcome: { title: "Tell me about your project", text: "I answer within two working days, also when it is a no.", button: "Begin" },
      questions: [
        ask("who", "contact", "Who am I talking to?", { required: true, parts: ["first", "last", "email", "company"] }),
        ask("what", "choice", "What do you need?", { required: true, many: true, other: true, ...options("A website", "A brand", "An app", "Someone to think along") }),
        ask("story", "long", "What should be different when it is done?", { required: true }),
        ask("money", "choice", "What can you spend?", { required: true, ...options("Under $5,000", "$5,000 to $20,000", "More than $20,000", "I don't know yet"), rules: rule("money", "is", "under-5-000-0", "small") }),
        ask("when", "date", "When does it have to be ready?"),
        ask("file", "file", "Is there a brief already?", { text: "A PDF or a picture of your notes is fine." }),
      ],
      endings: [
        { id: "thanks", title: "Thank you, {{who}}", text: "I read it today or tomorrow, and write back with questions or a time to talk." },
        { id: "small", title: "Let's be honest", text: "I'm not the right person for this budget. A ready-made template will take you further." },
      ],
    }),
  },
  {
    id: "wholesale", name: "Wholesale enquiry", about: "Sends shops and one-time buyers different ways.", group: "Win work", words: "b2b order sales lead shop stockist", minutes: 3,
    content: form("plum", {
      questions: [
        ask("kind", "choice", "Who is it for?", { required: true, ...options("A shop", "A restaurant or a hotel", "A gift for one person"), rules: rule("kind", "is", "a-gift-for-one-perso-2", "gift") }),
        ask("place", "text", "What is it called, and where is it?", { required: true }),
        ask("pieces", "number", "About how many pieces a year?", { required: true, min: 1 }),
        ask("site", "link", "Its website"),
        ask("mail", "email", "Where do we send the price list?", { required: true }),
      ],
      endings: [{ id: "thanks", title: "The price list is on its way", text: "It has the sizes, the prices and how long each piece takes." }, { id: "gift", title: "Come by the shop", text: "Single pieces are in our shop, wrapped if you like.", button: { label: "Open the shop", href: "https://example.com/shop" } }],
    }),
  },
  {
    id: "week", name: "The week in three questions", about: "A quiet check on how your team is doing.", group: "Run a team", words: "pulse employee check-in standup hr mood", minutes: 1,
    content: form("harbour", {
      questions: [
        ask("mood", "scale", "How was your week?", { required: true, min: 1, max: 5, low: "Heavy", high: "Good" }),
        ask("stuck", "yesno", "Is something in your way?", { required: true, rules: rule("stuck", "is", "false", "proud") }),
        ask("what", "long", "What is it, and who could help?"),
        ask("proud", "text", "One thing you are proud of"),
      ],
      endings: thanks("Have a good weekend", "Only your lead sees this."),
    }),
  },
  {
    id: "apply", name: "Job application", about: "Short enough that good people finish it.", group: "Run a team", words: "hiring career cv resume recruit apply", minutes: 5,
    content: form("ink", {
      welcome: { title: "Work with us", text: "No cover letter. Six questions, and we answer everyone.", button: "Apply" },
      questions: [
        ask("who", "contact", "Who are you?", { required: true, parts: ["first", "last", "email", "phone"] }),
        ask("proof", "link", "Something you made that you are proud of"),
        ask("part", "long", "What was your part in it?", { required: true, max: 600 }),
        ask("cv", "file", "Your CV"),
        ask("from", "date", "When could you start?"),
        ask("ok", "consent", "Can we keep this for six months?", { text: "Say no, and we delete it once this job is filled." }),
      ],
      endings: thanks("It is in", "You hear from us within a week, whatever we decide."),
    }),
  },
  {
    id: "quiz", name: "Quiz with a result", about: "Counts points, and ends on the result that fits.", group: "Have fun", words: "test score personality result game", minutes: 2,
    content: form("signal", {
      welcome: { title: "Early bird or night owl?", text: "Three questions tell.", button: "Find out" },
      questions: [
        ask("alarm", "choice", "The alarm rings. You...", { required: true, options: [{ id: "up", label: "Are up already", points: 3 }, { id: "ten", label: "Need ten more minutes", points: 1 }, { id: "what", label: "What alarm?", points: 0 }] }),
        ask("best", "choice", "When do you do your best work?", { required: true, options: [{ id: "early", label: "Before breakfast", points: 3 }, { id: "noon", label: "Around noon", points: 2 }, { id: "late", label: "When everyone sleeps", points: 0 }] }),
        ask("party", "yesno", "It is 10 in the evening. Is the party just starting?", { required: true, rules: rule("score", "over", "3", "bird"), next: "owl" }),
      ],
      endings: [{ id: "owl", title: "Night owl", text: "The world is quiet and it is all yours.", again: true }, { id: "bird", title: "Early bird", text: "By the time others wake up, you are done.", again: true }],
    }),
  },
  {
    id: "knowledge-quiz", name: "Quiz with right answers", about: "Says at once what is right and why, and counts at the end.", group: "Have fun", words: "test score right wrong correct trivia school learn exam", minutes: 2,
    content: form("harbour", {
      welcome: { title: "How well do you know clay?", text: "Five questions. You see right away if you had it.", button: "Test me" },
      questions: [
        ask("first", "choice", "What do you do with clay before anything else?", { required: true, options: [{ id: "wedge", label: "Wedge it" }, { id: "wet", label: "Make it wet" }, { id: "fire", label: "Fire it" }], right: ["wedge"], explain: "Wedging pushes the air out, so nothing bursts later." }),
        ask("leather", "yesno", "Is leather-hard clay ready for the kiln?", { required: true, right: ["false"], explain: "It is still damp inside. It has to be dry all the way first." }),
        ask("handle", "choice", "When do you put a handle on a cup?", { required: true, options: [{ id: "leather", label: "When it is leather-hard" }, { id: "wet", label: "While it is wet" }, { id: "dry", label: "When it is dry" }], right: ["leather"], explain: "Cup and handle dry together then, and don't pull apart." }),
        ask("times", "number", "How many times is a glazed bowl usually fired?", { required: true, min: 1, max: 9, right: ["2"], explain: "Once before the glaze, and once with it." }),
        ask("name", "dropdown", "What is clay called after its first firing?", { required: true, options: [{ id: "bisque", label: "Bisque" }, { id: "slip", label: "Slip" }, { id: "grog", label: "Grog" }], right: ["bisque"], explain: "It is hard by then, but it still drinks up the glaze." }),
      ],
      quiz: { by: "right", tell: true, review: true },
      endings: [
        { id: "more", title: "A good start", text: "Come to a class, and next time you know them all.", again: true },
        { id: "good", title: "You have clay on your hands", text: "Nearly all of them. Look below at what you missed.", again: true, from: 3 },
        { id: "all", title: "You could teach here", text: "Every single one was right.", again: true, from: 5 },
      ],
    }),
  },
  {
    id: "price", name: "Work out a price", about: "Adds up a price from the answers, and asks where to send it.", group: "Win work", words: "calculator quote estimate cost offer variable sum", minutes: 2,
    content: form("cobalt", {
      variables: [{ id: "price", name: "price", kind: "number", start: "0" }],
      welcome: { title: "What does a studio party cost?", text: "Four questions, and you know.", button: "Work it out" },
      questions: [
        ask("people", "number", "How many people are coming?", { required: true, min: 2, max: 30, acts: [act("set", "price", "{{people}}"), act("tag", "", "Big group", [{ about: "people", is: "over", value: "12" }])] }),
        ask("make", "choice", "What do you want to make?", { required: true, options: [{ id: "tiles", label: "Painted tiles" }, { id: "bowls", label: "Bowls by hand" }, { id: "wheel", label: "Cups on the wheel" }], acts: [act("times", "price", "28", [{ about: "make", is: "is", value: "tiles" }]), act("times", "price", "36", [{ about: "make", is: "is", value: "bowls" }]), act("times", "price", "45", [{ about: "make", is: "is", value: "wheel" }])] }),
        ask("food", "yesno", "Shall we set the table, with bread, cheese and drinks?", { required: true, acts: [act("add", "price", "120", [{ about: "food", is: "is", value: "true" }])] }),
        ask("mail", "email", "That is about ${{price}}. Where can we send the offer?", { required: true, text: "It holds for two weeks." }),
      ],
      endings: thanks("Your offer is on its way", "About ${{price}} for {{people}} people. We write back within a day."),
    }),
  },
  {
    id: "picture-vote", name: "Pick a picture", about: "One round of pictures, and you know what people like.", group: "Have fun", words: "vote poll image design taste choose", minutes: 1,
    content: form("cobalt", {
      questions: [
        ask("first", "picture", "Which one would you hang up?", { required: true, options: [{ id: "lake", label: "The lake", picture: "/samples/parley/lake.webp" }, { id: "pier", label: "The sea", picture: "/samples/parley/pier.webp" }, { id: "dusk", label: "The beach at dusk", picture: "/samples/parley/dusk.webp" }] }),
        ask("why", "text", "What made you pick it?"),
        ask("size", "scale", "How big should it be?", { min: 1, max: 5, low: "A postcard", high: "The whole wall" }),
      ],
      endings: thanks("Good eye", "The picture with the most votes gets printed first."),
    }),
  },
]
