import type { BoardLabel, BoardList, BoardPerson, PlannerEvent, WallpaperBoard, Wallpaper, WallpaperCard } from "@/components/screens/wallpaper-board-screen"

import { photoAt } from "./free-photo"

/*
 * Sample data for the demo of wallpaper-board-screen: a small studio that
 * makes tableware by hand. The pictures on the cards and behind them are photos.
 */

export const now = "2026-12-16T10:30"
export const me = "jo"

export const people: BoardPerson[] = [
  { id: "jo", name: "Jo Rivera", handle: "@jo", color: "orange" },
  { id: "inga", name: "Inga Halvorsen", handle: "@inga", color: "sky" },
  { id: "tunde", name: "Tunde Adeyemi", handle: "@tunde", color: "purple" },
  { id: "mei", name: "Mei Tanaka", handle: "@mei", color: "green" },
  { id: "rafa", name: "Rafa Quispe", handle: "@rafa", color: "pink" },
]

export const labels: BoardLabel[] = [
  { id: "table", name: "Tableware", color: "green" },
  { id: "vase", name: "Vases", color: "purple" },
  { id: "glaze", name: "Glaze test", color: "yellow" },
  { id: "trade", name: "Wholesale", color: "blue" },
  { id: "urgent", name: "Urgent", color: "red" },
  { id: "shop", name: "Web shop", color: "sky" },
]

export const board: WallpaperBoard = { id: "spring", title: "Spring collection", wallpaper: "dawn", starred: true, visibility: "team", team: "Acme Ceramics", recent: true }

export const boards: WallpaperBoard[] = [
  board,
  { id: "open-day", title: "Studio open day", wallpaper: "bloom", team: "Acme Ceramics", recent: true },
  { id: "website", title: "Shop website", wallpaper: "tide", team: "Acme Ceramics", recent: true },
  { id: "kiln", title: "Kiln and repairs", wallpaper: "ember", team: "Acme Ceramics" },
  { id: "classes", title: "Evening classes", wallpaper: "frost", team: "Acme Ceramics", recent: true },
  { id: "suppliers", title: "Clay and glaze suppliers", wallpaper: "moss", team: "Acme Ceramics" },
  { id: "home", title: "House move", wallpaper: "ocean", team: "Personal" },
  { id: "trip", title: "Trip to the coast", wallpaper: "dunes", team: "Personal" },
]

export const lists: BoardList[] = [
  { id: "ideas", title: "Ideas" },
  { id: "week", title: "This week" },
  { id: "wheel", title: "On the wheel" },
  { id: "kiln", title: "In the kiln", color: "orange" },
  { id: "shop", title: "Photos and shop" },
  { id: "done", title: "Done" },
]

/* ---- Pictures ---- */

const photo = (name: string) => `url(${photoAt(name)}) center / cover`

const VASES = photo("three-vases")
const PLATES = photo("three-plates")
const GLAZE = photo("glaze-tests")
const STUDIO = photo("studio-evening")

/** Photos where the screen has drawings, and its four plain colours. */
export const wallpapers: Wallpaper[] = [
  { id: "dawn", name: "Dawn", background: photo("wall-dawn") },
  { id: "aurora", name: "Night sky", background: photo("wall-night") },
  { id: "dunes", name: "Dunes", background: photo("wall-dunes"), tone: "light" },
  { id: "tide", name: "Tide", background: photo("wall-tide") },
  { id: "bloom", name: "Bloom", background: photo("wall-bloom") },
  { id: "frost", name: "Frost", background: photo("wall-frost"), tone: "light" },
  { id: "plum", name: "Plum", background: "radial-gradient(120% 120% at 100% 0%, #e0689a 0%, transparent 60%), linear-gradient(160deg, #4b2a8c, #8a3a96)" },
  { id: "ocean", name: "Ocean", background: "radial-gradient(110% 120% at 0% 100%, #1fa3a8 0%, transparent 60%), linear-gradient(200deg, #12305f, #1768a0)" },
  { id: "moss", name: "Moss", background: "radial-gradient(120% 110% at 100% 100%, #a3b545 0%, transparent 58%), linear-gradient(150deg, #12423c, #2f7452)" },
  { id: "ember", name: "Ember", background: "radial-gradient(120% 120% at 0% 0%, #f0934a 0%, transparent 60%), linear-gradient(150deg, #a83445, #6a1f4c)" },
]

export const covers = [
  { id: "vases", name: "Three vases", background: VASES },
  { id: "plates", name: "Three plates", background: PLATES },
  { id: "glaze", name: "Glaze tiles", background: GLAZE },
  { id: "studio", name: "The studio in the evening", background: STUDIO },
]

/* ---- Cards ---- */

const step = (id: string, text: string, done = false) => ({ id, text, done })

export const cards: WallpaperCard[] = [
  { id: "c1", listId: "ideas", title: "Speckled breakfast set in three sizes", labelIds: ["table"], notes: [{ id: "n1", who: "mei", at: "2026-12-15T16:05", text: "A small bowl would sell with it. People ask at every market." }] },
  { id: "c2", listId: "ideas", title: "Bud vases that stack", labelIds: ["vase", "shop"], cover: { background: VASES, size: "top" }, memberIds: ["inga"], description: "Three heights, one base. The neck of one holds the foot of the next." },
  { id: "c3", listId: "ideas", title: "Ask Halden Cafe what broke most last year" , labelIds: ["trade"] },
  { id: "c4", listId: "ideas", title: "Lids for the storage jars, cork or clay?" },
  { id: "c5", listId: "ideas", title: "Matt black, but food safe", labelIds: ["glaze"], links: [{ id: "k1", name: "Notes on matt glazes", href: "https://example.com/matt-glazes" }] },

  {
    id: "c6",
    listId: "week",
    title: "Launch plan for the spring collection",
    labelIds: ["shop", "urgent"],
    memberIds: ["jo", "mei"],
    start: "2026-12-08",
    due: "2026-12-17T09:00",
    cover: { background: PLATES, size: "top" },
    description: "Everything that has to be ready before the shop page goes up.\n\n## What we show\n- 14 pieces, in three glazes: **chalk**, **moss** and **ember**\n- One picture of each piece alone, and four of a laid table\n- The price list for shops, as a page of its own\n\nThe photos wait for the second glaze firing. If that slips by more than two days, we open with *chalk* and *moss* and add the rest in the week after.",
    checklists: [
      {
        id: "l1",
        title: "Before it goes up",
        items: [step("s1", "Choose the 14 pieces", true), step("s2", "Agree on prices with Inga", true), step("s3", "Write the words for each piece", true), step("s4", "Second glaze firing"), step("s5", "Photos of the laid table"), step("s6", "Send the price list to six shops")],
      },
      { id: "l2", title: "On the day", items: [step("s7", "Switch the front page"), step("s8", "Send the letter")] },
    ],
    links: [
      { id: "k2", name: "Price list, draft 3", href: "https://example.com/prices" },
      { id: "k3", name: "Table plan for the photos", href: "https://example.com/table-plan" },
    ],
    notes: [
      { id: "n2", who: "inga", at: "2026-12-16T09:52", text: "The kiln holds 11 of the 14 plates. I put the last three in with the mugs on Thursday." },
      { id: "n3", who: "jo", at: "2026-12-16T09:10", text: "marked “Write the words for each piece” as done on this card", event: true },
      { id: "n4", who: "jo", at: "2026-12-15T17:40", text: "Then we can still take the photos on Friday morning, when the light is good. I will move the van to the afternoon." },
      { id: "n5", who: "mei", at: "2026-12-15T11:20", text: "attached Table plan for the photos to this card", event: true },
      { id: "n6", who: "tunde", at: "2026-12-14T15:05", text: "Two of the six shops asked for the list **before** the holidays. Can it go out on Monday?" },
      { id: "n7", who: "jo", at: "2026-12-08T10:00", text: "moved this card from Ideas to This week", event: true },
    ],
  },
  { id: "c7", listId: "week", title: "Order 200 kg of stoneware clay", labelIds: ["urgent"], memberIds: ["tunde"], due: "2026-12-15T17:00", notes: [{ id: "n8", who: "tunde", at: "2026-12-15T09:30", text: "They can bring it on Friday if we call before noon." }] },
  { id: "c8", listId: "week", title: "Reply to the Lisbon shop about their 40 mugs", labelIds: ["trade"], memberIds: ["jo"], due: "2026-12-18T12:00", checklists: [{ id: "l3", title: "To answer", items: [step("s9", "Price for 40", true), step("s10", "Earliest day we can send")] }] },
  { id: "c9", listId: "week", title: "Clean the glaze buckets", done: true, memberIds: ["rafa"], due: "2026-12-15T18:00" },
  { id: "c10", listId: "week", title: "New labels for the shelves" },

  { id: "c11", listId: "wheel", title: "Serving bowls, 30 cm", labelIds: ["table", "trade"], memberIds: ["inga", "rafa"], start: "2026-12-14", due: "2026-12-19T17:00", checklists: [{ id: "l4", title: "Thrown", items: [step("s11", "First eight", true), step("s12", "Second eight", true), step("s13", "Third eight", true), step("s14", "Spares"), step("s15", "Trim the feet")] }] },
  { id: "c12", listId: "wheel", title: "Tall vases for the hotel lobby", labelIds: ["vase", "trade"], memberIds: ["inga"], cover: { color: "purple", size: "top" }, due: "2027-01-08T17:00", description: "Six of them, 48 cm after firing, so throw them at 54." },
  { id: "c13", listId: "wheel", title: "Espresso cups without a handle", labelIds: ["table"], memberIds: ["mei"] },
  { id: "c14", listId: "wheel", title: "Try the new porcelain on small plates", labelIds: ["glaze"], notes: [{ id: "n9", who: "mei", at: "2026-12-14T12:15", text: "It moves more than ours. Leave 2 mm." }, { id: "n10", who: "rafa", at: "2026-12-14T12:40", text: "And dry it slowly, under plastic." }] },
  { id: "c15", listId: "wheel", title: "Second candle holder, wider foot" },

  { id: "c16", listId: "kiln", title: "Glaze test: moss over chalk", labelIds: ["glaze"], cover: { background: GLAZE, size: "full" }, memberIds: ["mei"] },
  { id: "c17", listId: "kiln", title: "Dinner plates, second glaze firing", labelIds: ["table"], memberIds: ["inga", "jo"], due: "2026-12-17T08:00", checklists: [{ id: "l5", title: "Firing", items: [step("s16", "Load", true), step("s17", "Slow to 600", true), step("s18", "Hold at 1,240"), step("s19", "Cool, door shut")] }] },
  { id: "c18", listId: "kiln", title: "Mugs for the Lisbon shop, first 20", labelIds: ["trade", "table"], memberIds: ["rafa"] },

  { id: "c19", listId: "shop", title: "Picture of the studio for the front page", labelIds: ["shop"], cover: { background: STUDIO, size: "full" }, done: true },
  { id: "c20", listId: "shop", title: "Write about how the ember glaze is made", labelIds: ["shop"], memberIds: ["jo"], due: "2026-12-21T17:00", description: "Around 200 words, with the photo of the test tiles." },
  { id: "c21", listId: "shop", title: "Take photos of the breakfast set", labelIds: ["shop", "table"], memberIds: ["mei"], start: "2026-12-18", links: [{ id: "k4", name: "Shots we need", href: "https://example.com/shots" }] },
  { id: "c22", listId: "shop", title: "Postage prices for heavy parcels", memberIds: ["tunde"], notes: [{ id: "n11", who: "tunde", at: "2026-12-16T08:45", text: "Over 10 kg it is cheaper to send two." }] },

  { id: "c23", listId: "done", title: "Choose the three glazes", done: true, labelIds: ["glaze"], due: "2026-12-04T17:00", memberIds: ["inga"] },
  { id: "c24", listId: "done", title: "Fix the thermocouple in kiln 2", done: true, cover: { color: "green", size: "full" } },
  { id: "c25", listId: "done", title: "Agree on dates with the photographer", done: true, memberIds: ["jo"], notes: [{ id: "n12", who: "jo", at: "2026-12-10T14:20", text: "Friday the 18th, from nine." }] },
  { id: "c26", listId: "done", title: "Paper and boxes for 300 parcels", done: true, labelIds: ["shop"], checklists: [{ id: "l6", title: "Order", items: [step("s20", "Small boxes", true), step("s21", "Large boxes", true), step("s22", "Paper", true)] }] },

  { id: "i1", listId: "inbox", title: "Call the landlord about the back door", due: "2026-12-16T16:00" },
  { id: "i2", listId: "inbox", title: "Book: The Unknown Craftsman, for the shelf" },
  { id: "i3", listId: "inbox", title: "Rafa's birthday is on the 22nd", labelIds: ["urgent"] },
  { id: "i4", listId: "inbox", title: "Idea: a repair day, bring your chipped mugs", description: "Gold or plain clay. Two hours, eight people at most." },

  { id: "a1", listId: "week", title: "Old price list", archived: true },
  { id: "a2", listId: "ideas", title: "Garden pots, too heavy to send", archived: true, labelIds: ["trade"] },
]

/** Two cards have time in the planner. */
export const planned: WallpaperCard[] = cards.map((card) => (card.id === "c8" ? { ...card, plan: { start: "2026-12-16T11:00", minutes: 60 } } : card.id === "c20" ? { ...card, plan: { start: "2026-12-17T13:30", minutes: 90 } } : card))

export const events: PlannerEvent[] = [
  { id: "e1", title: "Team tea", start: "2026-12-14T09:00", end: "2026-12-14T09:30" },
  { id: "e2", title: "Kiln 2 check", start: "2026-12-15T13:00", end: "2026-12-15T14:00" },
  { id: "e3", title: "Call with Lisbon", start: "2026-12-16T14:00", end: "2026-12-16T14:45" },
  { id: "e4", title: "Glaze firing", start: "2026-12-17T08:00", end: "2026-12-17T10:00" },
  { id: "e5", title: "Photos", start: "2026-12-18T09:00", end: "2026-12-18T12:00" },
  { id: "e6", title: "Winter market", start: "2026-12-19", end: "2026-12-20" },
]
