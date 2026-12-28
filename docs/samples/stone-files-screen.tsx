import * as React from "react";

import type {
  StoneFilesActivity,
  StoneFilesComment,
  StoneFilesItem,
  StoneFilesPerson,
  StoneFilesSection,
  StoneFilesUpload,
} from "@/components/screens/stone-files-screen";

import { FreePhoto, photoAt } from "./free-photo";

/*
 * Fernhollow is a made up pottery with six people. The pages, sheets, plans and
 * marks below are drawn in code. The photos are files, and a film is a photo that moves.
 */

export const NOW = "2026-12-09T15:40:00";
export const ME = "jo";

export const PEOPLE: StoneFilesPerson[] = [
  { id: "jo", name: "Jo Rivera", email: "jo@plainui.dev" },
  { id: "tomasz", name: "Tomasz Wilk", email: "tomasz@plainui.dev" },
  { id: "amina", name: "Amina Diallo", email: "amina@plainui.dev" },
  { id: "kenji", name: "Kenji Mori", email: "kenji@plainui.dev" },
  { id: "leilani", name: "Leilani Kahale", email: "leilani@plainui.dev" },
  { id: "priya", name: "Priya Nair", email: "priya@plainui.dev" },
];

const KB = 1024;
const MB = 1024 * KB;
const team = (...editors: string[]) => editors.map((person) => ({ person, role: "edit" as const }));

export const ITEMS: StoneFilesItem[] = [
  /* The first page: one folder of your own, three of the team, a few loose files. */
  { id: "mine", name: "Jo Rivera", kind: "folder", folder: "member", modified: "2026-12-07T09:12:00", by: "jo", access: [{ person: "jo", role: "owner" }] },
  { id: "kiln", name: "Kiln and glaze", kind: "folder", folder: "team", modified: "2026-12-08T17:20:00", by: "tomasz", access: team("jo", "tomasz", "amina") },
  { id: "stalls", name: "Market stalls", kind: "folder", folder: "team", modified: "2026-12-09T11:04:00", by: "leilani", access: team("jo", "leilani") },
  { id: "photos", name: "Product photos", kind: "folder", folder: "team", modified: "2026-12-09T10:02:00", by: "amina", access: [...team("jo", "amina", "priya"), { person: "kenji", role: "view" }], link: { for: "view", who: "anyone", downloads: true, expires: "never" } },
  { id: "handbook", name: "Studio handbook.pdf", kind: "document", size: 1.9 * MB, pages: 3, ratio: 0.773, modified: "2026-11-18T14:35:00", by: "priya", starred: true, access: team("jo", "tomasz", "amina", "kenji", "leilani", "priya"), tags: ["team"] },
  { id: "prices", name: "Price list 2027.xlsx", kind: "sheet", size: 48.2 * KB, ratio: 1.32, modified: "2026-12-04T16:48:00", by: "priya", access: team("jo", "priya"), tags: ["shop"] },
  { id: "tour", name: "Studio tour.mp4", kind: "video", size: 41.6 * MB, length: 24, ratio: 1.778, modified: "2026-11-30T12:15:00", by: "kenji", access: team("jo", "kenji") },

  /* Jo's own folder */
  { id: "receipts", name: "Receipts", kind: "folder", parent: "mine", modified: "2026-12-05T18:02:00", by: "jo" },
  { id: "notes", name: "Notes", kind: "folder", parent: "mine", modified: "2026-12-07T09:12:00", by: "jo" },
  { id: "receipt-clay", name: "Clay delivery, November.pdf", kind: "document", parent: "receipts", size: 212 * KB, pages: 1, ratio: 0.773, modified: "2026-11-27T10:21:00", by: "jo" },
  { id: "receipt-power", name: "Kiln power, November.pdf", kind: "document", parent: "receipts", size: 187 * KB, pages: 1, ratio: 0.773, modified: "2026-12-05T18:02:00", by: "jo" },
  { id: "clay-pit", name: "A day at the clay pit.docx", kind: "document", parent: "notes", size: 36.4 * KB, pages: 1, ratio: 0.773, modified: "2026-12-07T09:12:00", by: "jo" },

  /* Kiln and glaze */
  { id: "glaze-tests", name: "Glaze tests, October.jpg", kind: "picture", parent: "kiln", size: 3.4 * MB, ratio: 1.25, modified: "2026-10-22T15:09:00", by: "tomasz", starred: true, tags: ["glaze"] },
  { id: "recipes", name: "Glaze recipes.pdf", kind: "document", parent: "kiln", size: 640 * KB, pages: 2, ratio: 0.773, modified: "2026-12-08T17:20:00", by: "tomasz", tags: ["glaze"] },
  { id: "firing", name: "Firing schedule.xlsx", kind: "sheet", parent: "kiln", size: 31.7 * KB, ratio: 1.32, modified: "2026-12-08T08:44:00", by: "amina" },
  { id: "rules", name: "Kiln room rules.pdf", kind: "document", parent: "kiln", size: 98.3 * KB, pages: 1, ratio: 0.773, modified: "2026-09-14T11:30:00", by: "tomasz" },
  { id: "throwing-vase", name: "Throwing a tall vase.mp4", kind: "video", parent: "kiln", size: 55.9 * MB, length: 21, ratio: 0.5625, modified: "2026-11-12T16:18:00", by: "kenji" },
  { id: "old-tests", name: "Tests from last year", kind: "folder", parent: "kiln", modified: "2025-12-19T13:00:00", by: "tomasz" },

  /* Market stalls */
  { id: "shelf", name: "Cosy corner.jpeg", kind: "picture", parent: "stalls", size: 68.59 * KB, ratio: 0.667, modified: "2026-12-08T10:33:00", by: "leilani", tags: ["harbour"] },
  { id: "garden", name: "Garden bowls.mp4", kind: "video", parent: "stalls", size: 8.77 * MB, length: 12, ratio: 0.5625, modified: "2026-12-08T10:34:00", by: "leilani" },
  { id: "harbour", name: "Harbour stall (edited).mp4", kind: "video", parent: "stalls", size: 17.37 * MB, length: 20, ratio: 0.5625, modified: "2026-12-09T11:04:00", by: "jo", starred: true, access: team("jo", "leilani"), link: { for: "view", who: "team", downloads: true, expires: "never" }, tags: ["harbour", "social"] },
  { id: "stall-plan", name: "Stall plan.png", kind: "picture", parent: "stalls", size: 402 * KB, ratio: 1.33, modified: "2026-12-06T13:27:00", by: "leilani", tags: ["harbour"] },
  { id: "market-page", name: "Winter market.web", kind: "link", parent: "stalls", size: 36, href: "https://example.com/winter-market", modified: "2026-12-01T18:17:00", by: "leilani" },

  /* Product photos */
  { id: "moon-jar", name: "Moon jar.jpg", kind: "picture", parent: "photos", size: 2.8 * MB, ratio: 0.8, modified: "2026-12-09T10:02:00", by: "amina", tags: ["spring"] },
  { id: "tall-vase", name: "Tall vase with branch.jpg", kind: "picture", parent: "photos", size: 3.1 * MB, ratio: 0.667, modified: "2026-12-09T09:51:00", by: "amina", tags: ["spring"] },
  { id: "blue-plates", name: "Blue plates.jpg", kind: "picture", parent: "photos", size: 4.2 * MB, ratio: 1, modified: "2026-12-03T14:12:00", by: "amina" },
  { id: "tea-set", name: "Tea set.jpg", kind: "picture", parent: "photos", size: 3.6 * MB, ratio: 1.4, modified: "2026-12-03T14:05:00", by: "amina" },
  { id: "ash-bowl", name: "Ash bowl.jpg", kind: "picture", parent: "photos", size: 2.2 * MB, ratio: 1.33, modified: "2026-11-25T09:40:00", by: "amina" },
  { id: "studio-shelf", name: "Shelf in the studio.jpg", kind: "picture", parent: "photos", size: 5.1 * MB, ratio: 1.5, modified: "2026-11-25T09:28:00", by: "priya" },
  { id: "catalogue", name: "Spring catalogue", kind: "folder", parent: "photos", modified: "2026-12-04T12:40:00", by: "priya" },
  { id: "draft", name: "Catalogue draft.pdf", kind: "document", parent: "catalogue", size: 12.4 * MB, pages: 3, ratio: 0.773, modified: "2026-12-04T12:40:00", by: "priya" },
  { id: "order-form", name: "Order form.docx", kind: "document", parent: "catalogue", size: 27.9 * KB, pages: 1, ratio: 0.773, modified: "2026-12-02T10:16:00", by: "priya" },
  { id: "marks", name: "Maker marks.png", kind: "picture", parent: "catalogue", size: 146 * KB, ratio: 1, modified: "2026-11-20T17:05:00", by: "kenji" },

  /* Deleted */
  { id: "gone-plan", name: "Stall plan, first try.png", kind: "picture", parent: "stalls", size: 388 * KB, ratio: 1.33, modified: "2026-12-02T09:20:00", by: "leilani", deleted: { at: "2026-12-06T13:31:00", by: "leilani" } },
  { id: "gone-flyer", name: "Winter flyer.docx", kind: "document", parent: "stalls", size: 44.1 * KB, ratio: 0.773, modified: "2026-11-21T15:00:00", by: "jo", deleted: { at: "2026-12-05T17:06:00", by: "jo" } },
  { id: "gone-blurry", name: "Moon jar, blurry.jpg", kind: "picture", parent: "photos", size: 2.6 * MB, ratio: 0.8, modified: "2026-12-03T13:58:00", by: "amina", deleted: { at: "2026-12-03T14:14:00", by: "amina" } },
  { id: "gone-prices", name: "Price list 2025.xlsx", kind: "sheet", size: 41 * KB, ratio: 1.32, modified: "2025-01-09T10:00:00", by: "priya", deleted: { at: "2026-12-01T18:13:00", by: "priya" } },
  { id: "gone-tests", name: "Cone 6 tests", kind: "folder", parent: "kiln", modified: "2026-08-30T10:00:00", by: "tomasz", deleted: { at: "2026-11-24T17:48:00", by: "tomasz" } },
];

export const SUGGESTED = ["stalls", "photos", "kiln", "harbour", "prices", "recipes"];

export const SECTIONS: StoneFilesSection[] = [{ id: "harbour-weekend", name: "Harbour weekend", items: ["stall-plan", "stalls"] }];

export const ACTIVITY: StoneFilesActivity[] = [
  { id: "a1", by: "leilani", at: "2026-12-09T12:31:00", action: "opened", file: "harbour", unread: true },
  { id: "a2", by: "amina", at: "2026-12-09T10:02:00", action: "added", file: "moon-jar", unread: true },
  { id: "a3", by: "tomasz", at: "2026-12-08T17:20:00", action: "edited", file: "recipes", unread: true },
  { id: "a4", by: "leilani", at: "2026-12-08T16:12:00", action: "commented on", file: "harbour", note: "The gulls are louder than you. Can we turn the sound down there?" },
  { id: "a5", by: "priya", at: "2026-12-04T16:48:00", action: "edited", file: "prices" },
  { id: "a6", by: "kenji", at: "2026-11-30T12:15:00", action: "added", file: "tour" },
  { id: "a7", by: "jo", at: "2026-12-09T11:04:00", action: "edited", file: "harbour" },
  { id: "a8", by: "jo", at: "2026-12-08T10:20:00", action: "added", file: "harbour" },
  { id: "a9", by: "tomasz", at: "2026-11-02T09:15:00", action: "added", file: "recipes" },
];

export const COMMENTS: StoneFilesComment[] = [
  { id: "c1", file: "harbour", by: "leilani", at: "2026-12-08T16:12:00", time: 9, text: "The gulls are louder than you. Can we turn the sound down for this part? @Jo Rivera" },
  { id: "c2", file: "harbour", by: "jo", at: "2026-12-08T16:30:00", reply: "c1", text: "Yes, I will lower it today. Thanks for spotting it!" },
  { id: "c3", file: "harbour", by: "kenji", at: "2026-12-09T09:05:00", time: 2, text: "Lovely light here. Good first frame for the post." },
  { id: "c4", file: "recipes", by: "amina", at: "2026-12-08T18:02:00", text: "Is the whiting right in the ash glaze? I had 20 in my notes." },
  { id: "c5", file: "recipes", by: "tomasz", at: "2026-12-08T18:40:00", reply: "c4", text: "Good catch, 22 is the new batch. I will add a line about it." },
  { id: "c6", file: "moon-jar", by: "priya", at: "2026-12-09T10:20:00", text: "This one for the cover, please." },
];

export const UPLOADS: StoneFilesUpload[] = [
  { id: "u1", name: "Harbour at dawn.jpg", size: 3.3 * MB, parent: "stalls" },
  { id: "u2", name: "Stall sign.png", size: 610 * KB, parent: "stalls" },
  { id: "u3", name: "Wrapping paper order.pdf", size: 240 * KB, parent: "stalls" },
  { id: "u4", name: "Packing the van.mp4", size: 36 * MB, parent: "stalls" },
  { id: "u5", name: "Spring colours.jpg", size: 2.7 * MB, parent: "photos" },
];

/* The drawings. Each one fills the width it gets. */

function Picture({ w, h, children, from, to }: { w: number; h: number; children: React.ReactNode; from: string; to: string }) {
  const id = React.useId();
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className="block size-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id})`} />
      {children}
    </svg>
  );
}

const StallPlan = () => (
  <svg viewBox="0 0 480 360" className="block size-full bg-[#fdfcf8]" fontFamily="ui-sans-serif, system-ui, sans-serif">
    <g fill="none" stroke="#e4e0d4">
      {Array.from({ length: 24 }, (_, n) => (
        <path key={`v${n}`} d={`M${n * 20} 0V360`} />
      ))}
      {Array.from({ length: 18 }, (_, n) => (
        <path key={`h${n}`} d={`M0 ${n * 20}H480`} />
      ))}
    </g>
    <text x="40" y="38" fontSize="15" fontWeight="650" fill="#1e1919">
      Harbour stall, 4 by 3 metres
    </text>
    <path d="M60 80H420V300H60Z" fill="#fff" stroke="#1e1919" strokeWidth="3" />
    <path d="M200 300H300" stroke="#fdfcf8" strokeWidth="6" />
    <g fill="#e7efff" stroke="#2f5191" strokeWidth="2">
      <rect x="72" y="92" width="336" height="42" />
      <rect x="72" y="146" width="42" height="142" />
      <rect x="366" y="146" width="42" height="142" />
    </g>
    <rect x="196" y="196" width="88" height="52" rx="4" fill="#f6e3d5" stroke="#a56c4c" strokeWidth="2" />
    <g fontSize="11" fill="#1e1919" textAnchor="middle">
      <text x="240" y="117">Shelf, jars and vases</text>
      <text x="240" y="219">Till and paper</text>
      <text x="240" y="234">2 people</text>
      <text x="250" y="322">Way in</text>
      <text transform="translate(97 217) rotate(-90)">Bowls</text>
      <text transform="translate(391 217) rotate(-90)">Plates</text>
    </g>
    <path d="M250 312V286m-5 7l5-8 5 8" fill="none" stroke="#c2452d" strokeWidth="2" />
    <path d="M60 64H420M60 58v12M420 58v12" stroke="#716b61" />
    <text x="240" y="59" fontSize="10" textAnchor="middle" fill="#716b61">
      4.0 m
    </text>
  </svg>
);

const Marks = () => (
  <svg viewBox="0 0 400 400" className="block size-full bg-[#ebe8df]">
    <g fill="none" stroke="#1e1919" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="110" cy="110" r="52" />
      <path d="M110 146V84M110 104c-20 0-28-12-28-26 18 0 28 10 28 26Zm0 16c18 0 26-10 26-24-18 0-26 10-26 24Z" />
      <path d="M244 76h100M254 76c0 50 14 84 40 84s40-34 40-84M280 62h28" />
      <path d="M70 330c0-60 26-86 40-86s40 26 40 86Z" />
      <path d="M92 330c0-34 10-52 18-52s18 18 18 52" />
    </g>
    <circle cx="294" cy="288" r="54" fill="#1e1919" />
    <path d="M294 322v-60M294 282c-20 0-28-12-28-26 18 0 28 10 28 26Zm0 16c18 0 26-10 26-24-18 0-26 10-26 24Z" fill="none" stroke="#ebe8df" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* The pages. */

const INK = "#1e1919";
const GREY = "#716b61";

function Paper({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 612 792" className="block size-full bg-white" fontFamily="ui-sans-serif, system-ui, sans-serif" fill={INK}>
      {children}
    </svg>
  );
}

function Lines({ x = 64, y, gap = 17, size = 11.5, fill = INK, children }: { x?: number; y: number; gap?: number; size?: number; fill?: string; children: string[] }) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill}>
      {children.map((line, n) => (
        <tspan key={n} x={x} dy={n ? gap : 0}>
          {line || " "}
        </tspan>
      ))}
    </text>
  );
}

const Head = ({ y, children }: { y: number; children: string }) => (
  <text x="64" y={y} fontSize="14" fontWeight="650">
    {children}
  </text>
);

function Table({ x = 64, y, widths, rows, height = 24 }: { x?: number; y: number; widths: number[]; rows: string[][]; height?: number }) {
  const starts = widths.map((_, n) => x + widths.slice(0, n).reduce((a, b) => a + b, 0));
  const width = widths.reduce((a, b) => a + b, 0);
  return (
    <g fontSize="11">
      <rect x={x} y={y} width={width} height={height} fill="#f3efe8" />
      {rows.map((row, r) => (
        <g key={r}>
          <path d={`M${x} ${y + (r + 1) * height}h${width}`} stroke="#dcd6cb" />
          {row.map((cell, c) => (
            <text key={c} x={c ? starts[c] + widths[c] - 8 : starts[c] + 8} y={y + r * height + height * 0.64} textAnchor={c ? "end" : "start"} fontWeight={r ? 400 : 650}>
              {cell}
            </text>
          ))}
        </g>
      ))}
    </g>
  );
}

function Handbook({ page = 1 }: { page?: number }) {
  if (page === 2)
    return (
      <Paper>
        <Head y={84}>Mornings</Head>
        <Lines y={108}>
          {["The first person in opens the vents and reads the kiln log before anything else.", "If a firing is still cooling, the door stays shut until it shows 90 degrees or less.", "Put the kettle on. Nobody throws well before tea."]}
        </Lines>
        <Head y={190}>Clay and water</Head>
        <Lines y={214}>
          {["Scraps go in the blue bin, never down the sink. We bring them back to life on", "Fridays. Mop the floor at the end of the day, and never sweep it dry. Clay dust is", "the one thing here that can really hurt you."]}
        </Lines>
        <Head y={296}>Shelves</Head>
        <Lines y={320}>{["Every shelf has a name on it. Things on the shelf by the door are for the shop,", "so please ask Priya before you move them."]}</Lines>
        <Table y={372} widths={[180, 150, 154]} rows={[["Shelf", "For", "Looked after by"], ["By the door", "The shop", "Priya"], ["Next to the wheel", "Work that dries", "Kenji"], ["Kiln room, left", "Ready for bisque", "Tomasz"], ["Kiln room, right", "Ready for glaze", "Amina"]]} />
        <text x="306" y="744" fontSize="10" textAnchor="middle" fill={GREY}>
          2
        </text>
      </Paper>
    );
  if (page === 3)
    return (
      <Paper>
        <Head y={84}>Who to ask</Head>
        <Table y={106} widths={[180, 304]} height={28} rows={[["Name", "Knows about"], ["Tomasz Wilk", "Glaze, the kiln and its moods"], ["Amina Diallo", "Photos, glaze tests"], ["Kenji Mori", "Throwing, film"], ["Leilani Kahale", "Markets and the van"], ["Priya Nair", "Orders, prices, the shop"], ["Jo Rivera", "Everything else"]]} />
        <Head y={352}>Days off</Head>
        <Lines y={376}>{["Write them in the calendar by the door at least two weeks ahead. We close from", "24 December to 4 January. The kiln gets a rest too."]}</Lines>
        <text x="306" y="744" fontSize="10" textAnchor="middle" fill={GREY}>
          3
        </text>
      </Paper>
    );
  return (
    <Paper>
      <path d="M0 0H612V270H0Z" fill="#7a4224" />
      <image href={photoAt("moon-jar")} width="612" height="270" preserveAspectRatio="xMidYMid slice" />
      <text x="64" y="336" fontSize="34" fontWeight="650">
        Studio handbook
      </text>
      <text x="64" y="362" fontSize="14" fill={GREY}>
        Fernhollow, winter 2026
      </text>
      <Lines y={410} size={13} gap={20}>
        {["How we work, where things live and who to ask. It is short on purpose.", "If something in here is wrong or old, change it and tell the others."]}
      </Lines>
      <Head y={490}>Inside</Head>
      <Lines y={516} gap={22}>{["1   Mornings", "2   Clay and water", "3   Shelves", "4   Who to ask", "5   Days off"]}</Lines>
      <text x="306" y="744" fontSize="10" textAnchor="middle" fill={GREY}>
        1
      </text>
    </Paper>
  );
}

const Recipes = ({ page = 1 }: { page?: number }) =>
  page === 2 ? (
    <Paper>
      <Head y={84}>Iron red</Head>
      <Table y={104} widths={[244, 120, 120]} rows={[["Material", "Parts", "For 5 kg"], ["Potash feldspar", "48", "2,400 g"], ["Silica", "22", "1,100 g"], ["Whiting", "14", "700 g"], ["Red iron oxide", "10", "500 g"], ["Kaolin", "6", "300 g"]]} />
      <Lines y={282} fill={GREY}>{["Fire to cone 9 and cool slowly from 1,000 to 900 degrees, about 60 an hour.", "Too fast and it turns brown. Still pretty, but not red."]}</Lines>
      <Head y={364}>Milk white</Head>
      <Table y={384} widths={[244, 120, 120]} rows={[["Material", "Parts", "For 5 kg"], ["Nepheline syenite", "40", "2,000 g"], ["Silica", "24", "1,200 g"], ["Dolomite", "18", "900 g"], ["Ball clay", "12", "600 g"], ["Tin oxide", "6", "300 g"]]} />
    </Paper>
  ) : (
    <Paper>
      <text x="64" y="92" fontSize="25" fontWeight="650">
        Glaze recipes
      </text>
      <text x="64" y="114" fontSize="12" fill={GREY}>
        Tomasz Wilk, last changed on 8 December 2026
      </text>
      <Head y={164}>Ash</Head>
      <Table y={184} widths={[244, 120, 120]} rows={[["Material", "Parts", "For 5 kg"], ["Washed wood ash", "40", "2,000 g"], ["Potash feldspar", "30", "1,500 g"], ["Whiting", "22", "1,100 g"], ["Red clay", "8", "400 g"]]} />
      <Lines y={330} fill={GREY}>{["Sieve twice at 80 mesh. Dip for three seconds, no longer, or it runs onto the shelf.", "Cone 9, reduction from 1,020 degrees."]}</Lines>
      <Head y={410}>Harbour blue</Head>
      <Table y={430} widths={[244, 120, 120]} rows={[["Material", "Parts", "For 5 kg"], ["Potash feldspar", "42", "2,100 g"], ["Silica", "28", "1,400 g"], ["Whiting", "18", "900 g"], ["Kaolin", "10", "500 g"], ["Cobalt carbonate", "2", "100 g"]]} />
      <Lines y={600} fill={GREY}>{["Wear a mask when you weigh the cobalt. Pour it, do not brush it."]}</Lines>
    </Paper>
  );

const Rules = () => (
  <Paper>
    <path d="M0 0H612V96H0Z" fill="#c2452d" />
    <text x="64" y="60" fontSize="28" fontWeight="650" fill="#fff">
      Kiln room rules
    </text>
    {[
      ["1", "Read the log first.", "It says what is in the kiln and how hot it is."],
      ["2", "Never open it above 90 degrees.", "The pots crack, and so do we."],
      ["3", "Gloves and glasses, every time.", "They hang on the hook left of the door."],
      ["4", "Nothing that burns within a metre.", "Boxes, paper and coats stay outside."],
      ["5", "Vents open before you light it.", "Leave them open until the next morning."],
      ["6", "Write down what you did.", "Time, cone and your name."],
    ].map(([n, title, text], row) => (
      <g key={n} transform={`translate(64 ${150 + row * 88})`}>
        <circle cx="18" cy="14" r="18" fill="#f3efe8" />
        <text x="18" y="20" fontSize="17" fontWeight="650" textAnchor="middle">
          {n}
        </text>
        <text x="58" y="12" fontSize="17" fontWeight="650">
          {title}
        </text>
        <text x="58" y="34" fontSize="13" fill={GREY}>
          {text}
        </text>
      </g>
    ))}
  </Paper>
);

const Receipt = ({ title, from, rows, total }: { title: string; from: string; rows: string[][]; total: string }) => (
  <Paper>
    <text x="64" y="96" fontSize="24" fontWeight="650">
      {title}
    </text>
    <Lines y={122} fill={GREY}>{[from, "To Fernhollow, Mill Lane"]}</Lines>
    <Table y={188} widths={[264, 100, 120]} height={30} rows={[["What", "Amount", "Price"], ...rows]} />
    <text x="548" y={260 + rows.length * 30} fontSize="18" fontWeight="650" textAnchor="end">
      {total}
    </text>
    <Lines y={300 + rows.length * 30} fill={GREY}>{["Paid by bank transfer. Thank you."]}</Lines>
  </Paper>
);

const ClayPit = () => (
  <Paper>
    <text x="64" y="96" fontSize="24" fontWeight="650">
      A day at the clay pit
    </text>
    <Lines y={134} gap={19} size={12.5}>
      {["We drove out at seven with the small van and four empty drums. The pit is an hour", "north, behind the old brick works. The owner let us dig where the bank had slipped.", "", "The top layer is yellow and full of roots. Below it, at about a metre, it turns grey", "and smooth. That is the one we want. It bends around a finger without cracking.", "", "We took 160 kg. It has to dry, then soak, then go through the sieve twice.", "First test bowls in the last week of January, if the frost holds off."]}
    </Lines>
    <svg x="64" y="320" width="484" height="230" viewBox="0 0 484 230">
      <path d="M0 0H484V230H0Z" fill="#c9d8dd" />
      <path d="M0 90Q120 50 240 84T484 60V230H0Z" fill="#8b9a6b" />
      <path d="M60 120Q200 84 420 128L400 230H90Z" fill="#c69a55" />
      <path d="M84 168Q220 140 408 172L400 230H90Z" fill="#8f949a" />
      <path d="M330 190l46-70" stroke="#5a371f" strokeWidth="6" strokeLinecap="round" />
      <path d="M318 186l24 14-14 22-18-10Z" fill="#494c50" />
    </svg>
    <text x="64" y="572" fontSize="11" fill={GREY}>
      Grey clay under the yellow, drawn from memory.
    </text>
  </Paper>
);

function Draft({ page = 1 }: { page?: number }) {
  if (page === 2)
    return (
      <Paper>
        <image href={photoAt("moon-jar")} x="64" y="64" width="232" height="290" preserveAspectRatio="xMidYMid slice" />
        <image href={photoAt("vase-celadon")} x="316" y="64" width="232" height="290" preserveAspectRatio="xMidYMid slice" />
        <text x="64" y="384" fontSize="14" fontWeight="650">
          Moon jar
        </text>
        <Lines y={404} fill={GREY}>{["24 cm, milk white with", "iron specks. $180"]}</Lines>
        <text x="316" y="384" fontSize="14" fontWeight="650">
          Tall vase
        </text>
        <Lines x={316} y={404} fill={GREY}>{["38 cm, pale green with", "an iron collar. $140"]}</Lines>
        <image href={photoAt("studio-shelf")} x="64" y="454" width="484" height="270" preserveAspectRatio="xMidYMid slice" />
      </Paper>
    );
  if (page === 3)
    return (
      <Paper>
        <text x="64" y="96" fontSize="24" fontWeight="650">
          For the table
        </text>
        <image href={photoAt("tea-set")} x="64" y="124" width="484" height="330" preserveAspectRatio="xMidYMid slice" />
        <Table y={488} widths={[244, 120, 120]} height={30} rows={[["Piece", "Size", "Price"], ["Teapot, ink black", "0.8 l", "$95"], ["Cup, dipped", "180 ml", "$24"], ["Bowl, ash", "22 cm", "$48"], ["Plate, harbour blue", "26 cm", "$42"]]} />
      </Paper>
    );
  return (
    <Paper>
      <image href={photoAt("vase-celadon")} width="612" height="792" preserveAspectRatio="xMidYMid slice" />
      <text x="48" y="700" fontSize="46" fontWeight="650" fill="#f6efe2">
        Spring
      </text>
      <text x="48" y="738" fontSize="18" fill="#f6efe2">
        Fernhollow, new work for 2027
      </text>
    </Paper>
  );
}

const OrderForm = () => (
  <Paper>
    <text x="64" y="96" fontSize="24" fontWeight="650">
      Order form
    </text>
    <Lines y={124} fill={GREY}>{["For shops. We answer within two working days."]}</Lines>
    {["Shop", "Name", "Email", "Send it to"].map((label, n) => (
      <g key={label}>
        <text x="64" y={178 + n * 46} fontSize="12" fontWeight="650">
          {label}
        </text>
        <path d={`M160 ${182 + n * 46}H548`} stroke="#a59d90" />
      </g>
    ))}
    <Table y={360} widths={[244, 120, 120]} height={30} rows={[["Piece", "Amount", "Price each"], ["Moon jar", "", "$108"], ["Tall vase", "", "$84"], ["Teapot, ink black", "", "$57"], ["Cup, dipped", "", "$14"], ["Bowl, ash", "", "$29"], ["Plate, harbour blue", "", "$25"]]} />
    <Lines y={610} fill={GREY}>{["Orders over $600 travel free. Broken on the way? Send a photo and we make a new one."]}</Lines>
  </Paper>
);

function Sheet({ columns, rows, mark }: { columns: string[]; rows: string[][]; mark?: number }) {
  return (
    <svg viewBox="0 0 660 500" className="block size-full bg-white" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="13" fill={INK}>
      <path d="M0 0H660V26H0ZM0 0H34V500H0Z" fill="#f3f1ec" />
      {columns.map((_, n) => (
        <text key={n} x={34 + (626 / columns.length) * (n + 0.5)} y="18" textAnchor="middle" fontSize="11" fill={GREY}>
          {String.fromCharCode(65 + n)}
        </text>
      ))}
      <path d="M34 26H660V54H34Z" fill="#175641" />
      {[columns, ...rows].map((row, r) => (
        <g key={r}>
          {r === mark && <path d={`M34 ${26 + r * 28}H660v28H34Z`} fill="#e9f3da" />}
          <text x="17" y={45 + r * 28} textAnchor="middle" fontSize="11" fill={GREY}>
            {r + 1}
          </text>
          {row.map((cell, c) => (
            <text key={c} x={c ? 34 + (626 / columns.length) * (c + 1) - 10 : 44} y={45 + r * 28} textAnchor={c ? "end" : "start"} fontWeight={r ? 400 : 650} fill={r ? INK : "#fff"}>
              {cell}
            </text>
          ))}
        </g>
      ))}
      <g stroke="#dfdacf">
        {Array.from({ length: 17 }, (_, n) => (
          <path key={n} d={`M0 ${26 + n * 28}H660`} />
        ))}
        <path d="M34 0V500" />
        {columns.map((_, n) => (
          <path key={n} d={`M${34 + (626 / columns.length) * (n + 1)} 0V500`} />
        ))}
      </g>
    </svg>
  );
}

const Prices = () => (
  <Sheet
    columns={["Piece", "Size", "Shop", "Online", "Change"]}
    mark={7}
    rows={[
      ["Moon jar", "24 cm", "$108", "$180", "+4%"],
      ["Tall vase", "38 cm", "$84", "$140", "+4%"],
      ["Jug", "1.2 l", "$39", "$65", "0%"],
      ["Teapot", "0.8 l", "$57", "$95", "+6%"],
      ["Cup, dipped", "180 ml", "$14", "$24", "0%"],
      ["Bowl, ash", "22 cm", "$29", "$48", "+3%"],
      ["Bowl, small", "14 cm", "$17", "$28", "+4%"],
      ["Plate, large", "26 cm", "$25", "$42", "+5%"],
      ["Plate, side", "18 cm", "$16", "$27", "+4%"],
      ["Oil bottle", "0.4 l", "$22", "$36", "new"],
      ["Butter dish", "17 cm", "$32", "$54", "new"],
      ["Candle holder", "9 cm", "$11", "$18", "0%"],
    ]}
  />
);

const Firing = () => (
  <Sheet
    columns={["Day", "Kiln", "Firing", "Top", "Who"]}
    mark={5}
    rows={[
      ["Mon 7 Dec", "Big", "Bisque", "1,000°", "Tomasz"],
      ["Tue 8 Dec", "Big", "Cooling", "", "Tomasz"],
      ["Tue 8 Dec", "Small", "Glaze test", "1,280°", "Amina"],
      ["Wed 9 Dec", "Big", "Glaze", "1,280°", "Amina"],
      ["Thu 10 Dec", "Big", "Cooling", "", "Kenji"],
      ["Fri 11 Dec", "Small", "Bisque", "1,000°", "Kenji"],
      ["Mon 14 Dec", "Big", "Glaze", "1,280°", "Tomasz"],
      ["Tue 15 Dec", "Big", "Cooling", "", "Tomasz"],
      ["Wed 16 Dec", "Small", "Gold", "760°", "Amina"],
      ["Thu 17 Dec", "Big", "Last one", "1,280°", "All"],
    ]}
  />
);

/* The five files on their way up. */

const StallSign = () => (
  <Picture w={360} h={270} from="#b9cfc6" to="#9ab5ab">
    <path d="M92 0V58M268 0V58" stroke="#3f3a33" strokeWidth="4" />
    <path d="M44 62H322V216H44Z" fill="#4a3626" opacity=".25" />
    <path d="M38 54H316V208H38Z" fill="#f4ecdd" stroke="#6a4a2f" strokeWidth="8" />
    <text x="177" y="118" textAnchor="middle" fontSize="38" fontWeight="650" fill="#2d4470" fontFamily="Georgia, serif">
      Fernhollow
    </text>
    <path d="M112 138H242" stroke="#c2321f" strokeWidth="3" />
    <text x="177" y="170" textAnchor="middle" fontSize="20" fill="#3b2a1e" fontFamily="Georgia, serif">
      Pots made by hand
    </text>
  </Picture>
);

const PackingTheVan = ({ time = 0 }: { time?: number }) => {
  const walk = (time % 6) / 6;
  return (
    <Picture w={640} h={360} from="#cfdbe0" to="#a9b7b4">
      <path d="M0 268H640V360H0Z" fill="#7b7770" />
      <path d="M0 268H640V276H0Z" fill="#96918a" />
      <path d="M250 74H560Q584 74 584 98V270H250Z" fill="#e9e4d8" />
      <path d="M584 142H610Q630 146 630 178V270H584Z" fill="#dcd6c7" />
      <path d="M590 152H608Q618 156 619 180H590Z" fill="#51626b" />
      <path d="M264 90H420V262H264Z" fill="#3a332c" />
      {[[274, 206], [328, 206], [274, 154], [328, 154], [374, 206]].slice(0, 2 + Math.min(3, Math.floor(time / 6))).map(([x, y]) => (
        <g key={`${x}${y}`}>
          <path d={`M${x} ${y}h50v52h-50Z`} fill="#c29a68" />
          <path d={`M${x} ${y + 14}h50`} stroke="#8d6a44" strokeWidth="4" />
        </g>
      ))}
      <circle cx="318" cy="274" r="30" fill="#26231f" />
      <circle cx="318" cy="274" r="12" fill="#b5b0a6" />
      <circle cx="548" cy="274" r="30" fill="#26231f" />
      <circle cx="548" cy="274" r="12" fill="#b5b0a6" />
      <g transform={`translate(${60 + walk * 120} ${Math.sin(time * 9) * 2})`}>
        <path d={`M8 318L${2 + Math.sin(time * 9) * 12} 344M20 318L${26 - Math.sin(time * 9) * 12} 344`} stroke="#2d3b52" strokeWidth="11" strokeLinecap="round" />
        <path d="M-4 250Q14 232 32 250L28 322H0Z" fill="#8c2f27" />
        <circle cx="14" cy="226" r="17" fill="#c68e6a" />
        <path d="M-3 224Q-2 204 16 206Q34 208 30 222Q14 212 -3 224Z" fill="#33251c" />
        <path d="M22 262h52v46H22Z" fill="#c29a68" />
        <path d="M22 274h52" stroke="#8d6a44" strokeWidth="4" />
        <path d="M8 266L40 290" stroke="#76271f" strokeWidth="10" strokeLinecap="round" />
      </g>
    </Picture>
  );
};

/** A photo as a file of its own. */
const shot = (name: string, at?: string) => function Shot() {
  return <FreePhoto name={name} at={at} />;
};
/** A film, as a photo that comes closer while it plays. */
const film = (name: string) => function Film({ time = 0 }: { time?: number }) {
  return <FreePhoto name={name} zoom={1 + time * 0.008} />;
};

const DRAWINGS: Record<string, React.ComponentType<{ page?: number; time?: number }>> = {
  handbook: Handbook,
  prices: Prices,
  tour: film("studio-shelf"),
  "receipt-clay": () => <Receipt title="Receipt 4471" from="Northbank Clay, 27 November 2026" rows={[["Stoneware, buff", "250 kg", "$310.00"], ["Porcelain", "50 kg", "$142.00"], ["Delivery", "1", "$35.00"]]} total="$487.00" />,
  "receipt-power": () => <Receipt title="Power, November" from="Meter 2, the kiln room" rows={[["Day rate", "412 kWh", "$123.60"], ["Night rate", "1,180 kWh", "$188.80"]]} total="$312.40" />,
  "clay-pit": ClayPit,
  "glaze-tests": shot("glaze-tests"),
  recipes: Recipes,
  firing: Firing,
  rules: Rules,
  "throwing-vase": film("throwing"),
  shelf: shot("cosy-corner"),
  garden: film("garden-bowls"),
  harbour: film("harbour-stall"),
  "stall-plan": StallPlan,
  "gone-plan": StallPlan,
  "moon-jar": shot("moon-jar"),
  "gone-blurry": () => <div className="size-full overflow-hidden *:blur-[6px]"><FreePhoto name="moon-jar" /></div>,
  "tall-vase": shot("vase-celadon"),
  "blue-plates": shot("blue-plates"),
  "tea-set": shot("tea-set"),
  "ash-bowl": shot("ash-bowl"),
  "studio-shelf": shot("studio-shelf"),
  draft: Draft,
  "order-form": OrderForm,
  marks: Marks,
  u1: shot("harbour-dawn"),
  u2: StallSign,
  u3: () => <Receipt title="Order 1182" from="Tallow Paper, 9 December 2026" rows={[["Wrapping paper, 50 cm", "4 rolls", "$96.00"], ["Paper string", "6", "$27.00"], ["Stickers, round", "500", "$41.00"]]} total="$164.00" />,
  u4: PackingTheVan,
  u5: shot("spring-colours"),
};

/** What is known about an upload once it is through. */
export const ARRIVED: Record<string, Partial<StoneFilesItem>> = {
  u1: { copyOf: "u1", ratio: 1.5 },
  u2: { copyOf: "u2", ratio: 1.33 },
  u3: { copyOf: "u3", ratio: 0.773, pages: 1 },
  u4: { copyOf: "u4", ratio: 1.778, length: 24 },
  u5: { copyOf: "u5", ratio: 1.33 },
};

/** A copy of a file keeps the drawing of the one it was made from. */
export function drawing(item: StoneFilesItem, at: { page?: number; time?: number }) {
  const Drawing = DRAWINGS[item.id] ?? DRAWINGS[item.copyOf ?? ""];
  return Drawing ? (
    <span dir="ltr" className="contents">
      <Drawing {...at} />
    </span>
  ) : null;
}
