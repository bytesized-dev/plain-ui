import type { WorkbookTable, TableComment, TableFile, TableNote, TablePerson, TableRecord, TableView } from "@/components/screens/apricot-table-screen";

import { FreePhoto } from "./free-photo";

/* A small pottery that makes and sells its own pieces. All of it is made up. */

export const TODAY = "2026-12-08";

export const PEOPLE: TablePerson[] = [
  { id: "jo", name: "Jo Rivera", email: "jo@plainui.dev", color: "#c23c00" },
  { id: "amara", name: "Amara Okafor", email: "amara@plainui.dev", color: "#0a7a70" },
  { id: "kenji", name: "Kenji Mori", email: "kenji@plainui.dev", color: "#7c37ef" },
  { id: "lucia", name: "Lucía Ferrer", email: "lucia@plainui.dev", color: "#b1249c" },
  { id: "tomasz", name: "Tomasz Zielny", email: "tomasz@plainui.dev", color: "#166ee1" },
  { id: "priya", name: "Priya Nair", email: "priya@plainui.dev", color: "#8a5600" },
];

type Shape = "bowl" | "mug" | "vase" | "plate" | "jug" | "planter" | "tile" | "candle";
const GLAZES = ["celadon", "oatmeal", "cobalt", "rust", "ink", "honey", "blush", "snow"];
/** The pieces with a second photo, from closer by. */
const CLOSER = ["mug.oatmeal", "planter.honey", "mug.ink", "mug.blush", "bowl.cobalt"];

const photo = (shape: Shape, glaze: string, n = 1): TableFile => ({ id: `${shape}.${glaze}.${n}`, name: `${shape}-${glaze}-${n}.png`, type: "image/png" });

/** The photo of a piece, from the shape and the glaze in its id. */
export function drawFile(file: TableFile) {
  const [shape, glaze, n] = file.id.split(".");
  if (!GLAZES.includes(glaze)) return undefined;
  return <FreePhoto name={`${shape}-${glaze}${n === "2" ? "-close" : ""}`} />;
}

const said = (id: string, who: string, at: string, text: string): TableComment => ({ id, who, at, text });

type Piece = [name: string, started: string, launch: string | null, stage: string, stock: number | null, shape: Shape | null, glazes: string[], makers: string[], price: number, rating: number | null, safe: boolean, uses: string[], notes: string];
const PIECES: Piece[] = [
  ["Low Tide Bowl", "2026-09-15", "2026-11-10", "kiln", 55, "bowl", ["celadon"], ["amara"], 48, 4, true, ["table"], "Foot ring is 2 mm too narrow. Trim the next batch wider."],
  ["Everyday Mug, Large", "2026-08-01", "2026-10-20", "sale", 90, "mug", ["oatmeal"], ["kenji"], 34, 5, true, ["table", "gift"], "Holds 420 ml to the rim."],
  ["Long Neck Vase", "2026-10-01", "2026-12-15", "sketch", 5, "vase", ["cobalt"], ["lucia"], 120, null, false, ["home"], "Neck wants two pulls. Third one tore."],
  ["Supper Plate", "2026-07-10", "2026-09-30", "archive", 100, "plate", ["snow"], ["amara", "tomasz"], 38, 5, true, ["table"], "Sold out twice. Bring it back in spring with a deeper well."],
  ["Morning Jug", "2026-08-20", "2026-10-10", "sale", 80, "jug", ["rust"], ["tomasz"], 72, 4, true, ["table"], "Pours clean when it is under two thirds full."],
  ["Windowsill Planter", "2026-06-15", "2026-11-30", "kiln", 65, "planter", ["honey"], ["priya"], 56, 3, false, ["garden", "home"], "Drain hole and saucer added after the first test."],
  ["Quarter Moon Tiles", "2026-10-12", "2027-01-20", "glaze", 40, "tile", ["cobalt", "snow"], ["lucia"], 14, null, false, ["home"], "Priced per tile. Sold by the dozen."],
  ["Taper Holder", "2026-09-02", "2026-11-18", "sale", 34, "candle", ["ink"], ["kenji"], 28, 4, false, ["home", "gift"], "Fits 22 mm candles."],
  ["Nesting Bowls", "2026-10-20", "2027-02-01", "throw", 18, "bowl", ["blush", "oatmeal"], ["amara", "jo"], 96, null, true, ["table", "gift"], "Set of three. The smallest has to clear the lip of the next."],
  ["Espresso Cup", "2026-07-28", "2026-10-02", "sale", 126, "mug", ["ink"], ["kenji"], 22, 5, true, ["table"], ""],
  ["Bud Vase", "2026-09-18", "2026-11-25", "sale", 47, "vase", ["blush"], ["lucia"], 32, 4, false, ["home", "gift"], "One stem, 11 cm tall."],
  ["Bread Plate", "2026-10-30", null, "throw", 24, "plate", ["celadon"], ["tomasz"], 24, null, true, ["table"], ""],
  ["Olive Oil Jug", "2026-08-11", "2026-10-28", "sale", 41, "jug", ["honey"], ["tomasz", "priya"], 44, 3, true, ["table"], "Cork size 18. Ordered from the same mill as last year."],
  ["Hanging Planter", "2026-11-04", "2027-03-01", "sketch", null, "planter", ["rust"], ["priya"], 64, null, false, ["garden"], "Rope or leather? Ask three shops."],
  ["Soup Mug", "2026-08-25", "2026-11-05", "kiln", 38, "mug", ["celadon"], ["kenji"], 36, 4, true, ["table"], "Handle sits lower than on the large mug."],
  ["Wide Rim Pasta Bowl", "2026-07-02", "2026-09-12", "sale", 72, "bowl", ["snow"], ["amara"], 42, 5, true, ["table"], ""],
  ["Floor Vase", "2026-09-29", "2027-01-30", "throw", 3, "vase", ["ink"], ["lucia", "jo"], 340, null, false, ["home"], "Thrown in two parts. Dry the join for a day before moving it."],
  ["Honeycomb Tiles", "2026-11-12", null, "sketch", null, "tile", ["honey"], ["priya"], 12, null, false, ["home"], ""],
  ["Tea Light Dish", "2026-06-30", "2026-08-22", "archive", 0, "candle", ["snow"], ["kenji"], 16, 3, false, ["gift"], "Too fiddly for the price."],
  ["Serving Platter", "2026-09-08", "2026-12-01", "glaze", 12, "plate", ["cobalt"], ["tomasz"], 88, 4, true, ["table", "gift"], "Warps past 36 cm. Keep it at 34."],
  ["Salt Cellar", "2026-10-06", "2026-12-12", "glaze", 60, "bowl", ["oatmeal"], ["jo"], 26, null, true, ["table", "gift"], "Lid is walnut, cut by a friend of the studio."],
  ["Ribbed Tumbler", "2026-08-15", "2026-10-15", "sale", 84, "mug", ["blush"], ["kenji", "amara"], 28, 4, true, ["table"], ""],
  ["Watering Jug", "2026-11-02", null, "throw", 6, "jug", ["celadon"], ["priya"], 78, null, false, ["garden"], "Spout angle is still wrong at half full."],
  ["Herb Planter Trio", "2026-07-20", "2026-09-25", "sale", 29, "planter", ["oatmeal"], ["priya"], 84, 4, false, ["garden", "gift"], "Sold with a tray."],
  ["Cake Stand", "2026-10-25", "2027-02-14", "sketch", null, "plate", ["blush"], ["lucia"], 110, null, true, ["table"], ""],
  ["Breakfast Bowl", "2026-06-20", "2026-08-30", "sale", 118, "bowl", ["cobalt"], ["amara"], 30, 5, true, ["table"], "The one people come back for."],
  ["Chamber Candlestick", "2026-09-22", "2026-12-04", "kiln", 20, "candle", ["rust"], ["jo"], 46, null, false, ["home"], ""],
  ["Carafe and Cup", "2026-10-15", "2027-01-10", "throw", 9, "jug", ["ink"], ["tomasz"], 92, null, true, ["home", "gift"], "The cup has to sit on top without rattling."],
  ["Ikebana Vase", "2026-08-04", "2026-10-31", "sale", 15, "vase", ["celadon"], ["lucia"], 140, 5, false, ["home"], "Brass pins are bought in. 40 left."],
  ["Ramen Bowl", "2026-09-10", "2026-11-20", "sale", 53, "bowl", ["ink"], ["kenji"], 44, 4, true, ["table"], ""],
  ["Travel Mug", "2026-11-18", null, "sketch", null, null, [], ["kenji"], 40, null, true, [], "Needs a lid we can buy in small numbers."],
  ["Desk Planter", "2026-10-08", "2026-12-20", "glaze", 33, "planter", ["blush"], ["priya"], 30, null, false, ["home", "gift"], ""],
  ["Splash Tiles", "2026-07-15", "2026-10-05", "sale", 640, "tile", ["celadon"], ["lucia", "priya"], 9, 4, false, ["home"], "Sold by the box of 24."],
  ["Dinner Set for Four", "2026-08-30", "2026-11-28", "kiln", 8, "plate", ["oatmeal"], ["amara", "tomasz"], 390, null, true, ["table", "gift"], "Four plates, four bowls, four mugs. Pack in two boxes."],
  ["Match Striker", "2026-09-25", "2026-11-15", "sale", 44, "candle", ["honey"], ["jo"], 24, 4, false, ["home", "gift"], "The rough band stays bare of glaze."],
  ["Pet Bowl", "2026-11-20", null, "sketch", null, null, ["rust"], ["jo"], 36, null, true, [], ""],
];

const pieceId = (n: number) => `piece-${n + 1}`;

const pieces: TableRecord[] = PIECES.map(([name, started, launch, stage, stock, shape, glazes, makers, price, rating, safe, uses, notes], n) => ({
  id: pieceId(n),
  values: {
    name,
    started,
    launch,
    stage,
    stock,
    photo: shape ? [photo(shape, glazes[0]), ...(CLOSER.includes(`${shape}.${glazes[0]}`) ? [photo(shape, glazes[0], 2)] : [])] : [],
    glazes,
    makers,
    price,
    rating,
    safe,
    uses,
    notes,
    page: stage === "sale" ? `plainui.dev/pieces/${name.toLowerCase().replace(/[^a-z]+/g, "-")}` : null,
  },
  ...(n === 0 && {
    comments: [
      said("c1", "amara", "2026-12-07T14:20:00", "First twelve came out of the kiln this morning. Two have a hairline crack at the foot."),
      said("c2", "jo", "2026-12-07T15:02:00", "Can we trim the next batch wider and fire it slower? @Amara Okafor"),
      said("c3", "amara", "2026-12-08T09:10:00", "Yes. I will set 6 aside so the shops still get theirs before the holidays."),
    ],
    history: [
      { id: "h1", who: "amara", at: "2026-12-07T14:12:00", field: "In stock", before: "43", after: "55" },
      { id: "h2", who: "jo", at: "2026-12-01T10:05:00", field: "Stage", before: "Glazing", after: "In the kiln" },
      { id: "h3", who: "amara", at: "2026-09-15T08:40:00", after: "Made this piece" },
    ],
  }),
  ...(n === 6 && { comments: [said("c4", "lucia", "2026-12-04T11:30:00", "Snow on cobalt reads better than the other way around. Photos on Friday.")] }),
}));

const SHOPS: [string, string, string, string][] = [
  ["Corner & Crumb", "Porto", "tomasz", "2025-03-04"],
  ["Tallgrass Home", "Omaha", "amara", "2024-10-19"],
  ["Lantern Row", "Kyoto", "kenji", "2025-06-22"],
  ["Casa Menta", "Oaxaca", "lucia", "2025-01-12"],
  ["Nine Shelves", "Utrecht", "tomasz", "2024-08-02"],
  ["Harbour Goods", "Cork", "amara", "2026-02-15"],
  ["Paper & Pine", "Bergen", "jo", "2026-04-09"],
  ["Indigo Lane", "Jaipur", "priya", "2025-11-27"],
];

/** The same numbers every time, so the page on the server and in the browser agree. */
function numbers(seed: number) {
  let now = seed;
  return (below: number) => {
    now = (now * 48271) % 2147483647;
    return now % below;
  };
}

const roll = numbers(1207);
const ORDER_STATES = ["new", "packing", "sent", "sent", "sent", "back"];
const orders: TableRecord[] = Array.from({ length: 420 }, (_, n) => {
  const piece = roll(PIECES.length);
  const quantity = 1 + roll(24);
  const placed = new Date(Date.UTC(2026, 11, 8) - Math.floor(n * 0.8) * 864e5).toISOString().slice(0, 10);
  const state = n < 14 ? ORDER_STATES[roll(2)] : ORDER_STATES[2 + roll(4)];
  return {
    id: `order-${n + 1}`,
    values: {
      number: `A-${1420 - n}`,
      placed,
      shop: [`shop-${1 + roll(SHOPS.length)}`],
      piece: [pieceId(piece)],
      quantity,
      total: Math.round(quantity * PIECES[piece][8] * 0.6 * 100) / 100,
      state,
      packed: state === "sent",
      packer: [PEOPLE[roll(PEOPLE.length)].id],
      weight: Math.round(quantity * (4 + roll(12))) / 10,
    },
  };
});

const glazes: TableRecord[] = GLAZES.map((id, n) => ({
  id,
  values: {
    name: id.charAt(0).toUpperCase() + id.slice(1),
    cone: [6, 6, 6, 10, 10, 6, 6, 6][n],
    finish: ["gloss", "matte", "gloss", "satin", "matte", "gloss", "satin", "satin"][n],
    left: [62, 18, 40, 75, 9, 33, 51, 88][n],
    tests: [photo("tile", id)],
    pieces: pieces.filter((p) => (p.values.glazes as string[]).includes(id)).map((p) => p.id),
    recipe: ["Iron at 1.5 percent. Thicker is greener.", "Buttery where it breaks over ribs.", "Cobalt carbonate at 1 percent. Runs if it is thick.", "Fire slower than the others.", "Two coats, or it streaks.", "Amber when thin, brown when it pools.", "Tin fades it. Keep it away from the snow bucket.", "Our liner. Food safe, tested in May."][n],
  },
}));

const view = (rest: Partial<TableView> & Pick<TableView, "id" | "name">): TableView => ({ kind: "grid", ...rest });

export const TABLES: WorkbookTable[] = [
  {
    id: "pieces",
    name: "Pieces",
    item: "piece",
    items: "pieces",
    fields: [
      { id: "name", name: "Name", type: "text" },
      { id: "started", name: "Started", type: "date" },
      { id: "launch", name: "Launch day", type: "date" },
      {
        id: "stage",
        name: "Stage",
        type: "select",
        options: [
          { id: "sketch", name: "Sketch", tone: "blue" },
          { id: "throw", name: "On the wheel", tone: "purple" },
          { id: "glaze", name: "Glazing", tone: "teal" },
          { id: "kiln", name: "In the kiln", tone: "cyan" },
          { id: "sale", name: "On sale", tone: "deep-green" },
          { id: "archive", name: "Retired", tone: "yellow" },
        ],
      },
      { id: "stock", name: "In stock", type: "number" },
      { id: "photo", name: "Photos", type: "attachment" },
      { id: "glazes", name: "Glazes", type: "link", table: "glazes", back: "pieces" },
      { id: "makers", name: "Makers", type: "person" },
      { id: "price", name: "Price", type: "currency" },
      { id: "rating", name: "How it feels", type: "rating", description: "How it feels in the hand, as voted on Fridays" },
      { id: "safe", name: "Food safe", type: "checkbox" },
      {
        id: "uses",
        name: "Sold for",
        type: "multiSelect",
        options: [
          { id: "table", name: "Table", tone: "orange" },
          { id: "home", name: "Home", tone: "pink" },
          { id: "garden", name: "Garden", tone: "green" },
          { id: "gift", name: "Gift", tone: "red" },
        ],
      },
      { id: "notes", name: "Notes", type: "longText" },
      { id: "page", name: "Page", type: "url" },
    ],
    records: pieces,
    views: [
      view({ id: "all", name: "All pieces", summaries: { stock: "sum", price: "average" } }),
      view({ id: "stages", name: "By stage", groups: [{ field: "stage" }], hidden: ["launch", "uses"], summaries: { stock: "sum", price: "average", rating: "average" }, colorBy: "stage" }),
      view({ id: "restock", name: "Running low", filters: [{ id: "f1", field: "stage", is: "is", value: "sale" }, { id: "f2", field: "stock", is: "less", value: "50" }], sorts: [{ field: "stock" }], summaries: { stock: "sum" } }),
      { id: "board", name: "Studio board", kind: "kanban", stackBy: "stage", cover: "photo", hidden: ["started", "notes", "page", "safe", "rating", "stock"] },
      { id: "cards", name: "Lookbook", kind: "gallery", cover: "photo", hidden: ["started", "launch", "notes", "page", "safe", "stock"], filters: [{ id: "f3", field: "photo", is: "filled" }] },
    ],
  },
  {
    id: "orders",
    name: "Orders",
    item: "order",
    items: "orders",
    fields: [
      { id: "number", name: "Order", type: "text" },
      { id: "placed", name: "Placed", type: "date" },
      { id: "shop", name: "Shop", type: "link", table: "shops" },
      { id: "piece", name: "Piece", type: "link", table: "pieces" },
      { id: "quantity", name: "Quantity", type: "number" },
      { id: "total", name: "Total", type: "currency" },
      {
        id: "state",
        name: "State",
        type: "select",
        options: [
          { id: "new", name: "New", tone: "blue" },
          { id: "packing", name: "Packing", tone: "yellow" },
          { id: "sent", name: "Sent", tone: "green" },
          { id: "back", name: "Sent back", tone: "red" },
        ],
      },
      { id: "packed", name: "Packed", type: "checkbox" },
      { id: "packer", name: "Packed by", type: "person" },
      { id: "weight", name: "Weight in kg", type: "number", decimals: 1 },
    ],
    records: orders,
    views: [view({ id: "orders-all", name: "Every order", summaries: { total: "sum", quantity: "sum", weight: "sum" } }), view({ id: "orders-shop", name: "By shop", groups: [{ field: "shop" }, { field: "state" }], summaries: { total: "sum", quantity: "sum" } })],
  },
  {
    id: "shops",
    name: "Shops",
    item: "shop",
    items: "shops",
    fields: [
      { id: "name", name: "Shop", type: "text" },
      { id: "city", name: "City", type: "text" },
      { id: "contact", name: "Looked after by", type: "person" },
      { id: "since", name: "With us since", type: "date", dateFormat: "long" },
    ],
    records: SHOPS.map(([name, city, contact, since], n) => ({ id: `shop-${n + 1}`, values: { name, city, contact: [contact], since } })),
    views: [view({ id: "shops-all", name: "All shops" })],
  },
  {
    id: "glazes",
    name: "Glazes",
    item: "glaze",
    items: "glazes",
    fields: [
      { id: "name", name: "Glaze", type: "text" },
      { id: "cone", name: "Cone", type: "number" },
      {
        id: "finish",
        name: "Finish",
        type: "select",
        options: [
          { id: "gloss", name: "Gloss", tone: "cyan" },
          { id: "satin", name: "Satin", tone: "purple" },
          { id: "matte", name: "Matte", tone: "gray" },
        ],
      },
      { id: "left", name: "Left in the bucket", type: "percent" },
      { id: "tests", name: "Test tile", type: "attachment" },
      { id: "pieces", name: "Pieces", type: "link", table: "pieces", back: "glazes" },
      { id: "recipe", name: "Notes", type: "longText" },
    ],
    records: glazes,
    views: [view({ id: "glazes-all", name: "All glazes", rowHeight: "medium" })],
  },
];

export const NO_PIECES: WorkbookTable[] = TABLES.map((table) => (table.id === "pieces" ? { ...table, records: [] } : table));

export const NOTES: TableNote[] = [
  { id: "n1", who: "amara", text: "answered your comment on Low Tide Bowl.", at: "2026-12-08T09:10:00", unread: true, table: "pieces", record: "piece-1" },
  { id: "n2", who: "lucia", text: "commented on Quarter Moon Tiles.", at: "2026-12-04T11:30:00", table: "pieces", record: "piece-7" },
  { id: "n3", who: "kenji", text: "put you on Nesting Bowls.", at: "2026-12-02T16:45:00", table: "pieces", record: "piece-9" },
];
