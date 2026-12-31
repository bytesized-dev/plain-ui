import { BookmarkIcon } from "@/components/icons/bookmark";
import { CheckIcon } from "@/components/icons/check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { CircleCheckIcon } from "@/components/icons/circle-check";
import { CodeIcon } from "@/components/icons/code";
import { CopyIcon } from "@/components/icons/copy";
import { ExpandIcon } from "@/components/icons/expand";
import { LinkIcon } from "@/components/icons/link";
import { MinusIcon } from "@/components/icons/minus";
import { MoreIcon } from "@/components/icons/more";
import { PencilIcon } from "@/components/icons/pencil";
import { PlusIcon } from "@/components/icons/plus";
import { TrashIcon } from "@/components/icons/trash";
import { Button } from "@/components/ui/button";
import { Gradient } from "@/components/ui/gradient";
import { Input } from "@/components/ui/input";
import { FREE_GRADIENTS } from "@/lib/gradients";
import { cn } from "@/lib/utils";

import type { OpenCard } from "./component-preview";

/*
 * What stands on the card of a component that opens, where its demo would show only a button. These are drawn as they look open,
 * in the words of the demo, and are only to look at. The view has the demo. They come in a file of their own (component-preview.tsx).
 */
const PANEL = "border border-line text-start shadow-(--elev-pop)";
const DIALOG = cn(PANEL, "grid w-72 gap-4 rounded-(--card-radius) bg-surface p-5 dark:bg-raised");
const POPOVER = cn(PANEL, "rounded-xl bg-popover text-popover-foreground");

const Words = ({ title, text }: { title: string; text: string }) => (
  <div className="grid gap-1">
    <p className="text-[16px] font-semibold tracking-[-0.01em]">{title}</p>
    <p className="text-[13.5px] text-ink-2">{text}</p>
  </div>
);
const Row = ({ icon, end, on, danger, children }: { icon?: React.ReactNode; end?: React.ReactNode; on?: boolean; danger?: boolean; children: React.ReactNode }) => (
  <div className={cn("flex h-8 items-center gap-2 rounded-lg px-2 [&_svg]:size-4", on && "bg-hover", danger ? "text-danger-ink" : "[&_svg]:text-ink-2")}>
    {icon ?? <span className="size-4" />}
    {children}
    <span className="ms-auto font-mono text-[11.5px] text-ink-2">{end}</span>
  </div>
);
const LINK = "flex h-9 items-center gap-1 rounded-full px-3";
const Line = () => <div className="-mx-1 my-1 h-px bg-line" />;

const OPEN: Record<OpenCard, React.ReactNode> = {
  dialog: (
    <div className={DIALOG}>
      <Words title="Rename collection" text="Links to it keep working." />
      <Input defaultValue="Sign in parts" aria-label="Name" />
      <div className="flex justify-end gap-2">
        <Button variant="ghost">Cancel</Button>
        <Button>Rename</Button>
      </div>
    </div>
  ),
  "alert-dialog": (
    <div className={DIALOG}>
      <Words title="Delete your account?" text="This removes your saved parts and your key. It cannot be undone." />
      <div className="flex justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete account</Button>
      </div>
    </div>
  ),
  sheet: (
    <div className={cn(PANEL, "flex h-56 w-72 justify-end overflow-hidden rounded-xl bg-canvas")}>
      <div className="flex w-48 flex-col gap-3 border-s border-line bg-surface p-4 shadow-(--elev-pop) dark:bg-raised">
        <p className="text-[15px] font-semibold">Edit page</p>
        <Input defaultValue="Welcome to the docs" aria-label="Title" />
        <div className="mt-auto flex justify-end gap-1.5">
          <Button size="sm" variant="ghost">
            Cancel
          </Button>
          <Button size="sm">Save</Button>
        </div>
      </div>
    </div>
  ),
  drawer: (
    <div className={cn(PANEL, "flex h-56 w-64 items-end overflow-hidden rounded-xl bg-canvas")}>
      <div className="grid w-full justify-items-center gap-3 rounded-t-xl border-t border-line bg-surface px-4 pt-2 pb-4 shadow-(--elev-pop) dark:bg-raised">
        <span className="h-1 w-9 rounded-full bg-line-strong" />
        <p className="text-[15px] font-semibold">Icon size</p>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" aria-label="Smaller">
            <MinusIcon />
          </Button>
          <span className="min-w-10 text-center text-2xl leading-none font-semibold tabular-nums">24</span>
          <Button variant="outline" size="icon" aria-label="Larger">
            <PlusIcon />
          </Button>
        </div>
        <Button className="w-full">Use this size</Button>
      </div>
    </div>
  ),
  popover: (
    <div className="grid justify-items-start gap-2">
      <Button variant="outline">Rename collection</Button>
      <div className={cn(POPOVER, "grid w-64 gap-3 p-4")}>
        <Input defaultValue="Sign in parts" aria-label="Name" />
        <Button size="sm" className="justify-self-end">
          Save
        </Button>
      </div>
    </div>
  ),
  "dropdown-menu": (
    <div className="grid justify-items-start gap-1.5">
      <Button variant="outline" size="icon" aria-label="More">
        <MoreIcon />
      </Button>
      <div className={cn(POPOVER, "w-56 p-1")}>
        <Row icon={<CodeIcon />} end="C" on>
          Copy code
        </Row>
        <Row icon={<LinkIcon />} end="L">
          Copy link
        </Row>
        <Row icon={<ExpandIcon />} end="O">
          Open in a new tab
        </Row>
        <Line />
        <Row end={<CheckIcon />}>Save for later</Row>
      </div>
    </div>
  ),
  "context-menu": (
    <div className={cn(POPOVER, "w-56 p-1")}>
      <Row icon={<PencilIcon />} end="F2">
        Rename
      </Row>
      <Row icon={<CopyIcon />} end="⌘D" on>
        Duplicate
      </Row>
      <Row end={<CheckIcon />}>Pinned</Row>
      <Line />
      <Row icon={<TrashIcon />} end="⌫" danger>
        Delete
      </Row>
    </div>
  ),
  menubar: (
    <div className="grid gap-1.5">
      <div className="flex w-fit gap-0.5 rounded-xl border border-line bg-surface p-1 font-medium text-ink-2 shadow-(--elev-card)">
        <span className="rounded-lg bg-hover px-2.5 py-1 text-ink">File</span>
        <span className="px-2.5 py-1">Edit</span>
        <span className="px-2.5 py-1">View</span>
      </div>
      <div className={cn(POPOVER, "w-52 p-1")}>
        <Row icon={<PlusIcon />} end="⌘N" on>
          New screen
        </Row>
        <Row end="⌘O">Open</Row>
        <Line />
        <Row end="⌘E">Export as code</Row>
      </div>
    </div>
  ),
  "navigation-menu": (
    <div className="grid justify-items-center gap-2">
      <div className="flex gap-0.5 font-medium text-ink-2">
        <span className={cn(LINK, "bg-hover text-ink")}>
          Library <ChevronDownIcon className="size-3.5 rotate-180" />
        </span>
        <span className={LINK}>
          Learn <ChevronDownIcon className="size-3.5" />
        </span>
        <span className={LINK}>Pricing</span>
      </div>
      <div className={cn(POPOVER, "grid w-72 gap-0.5 p-1.5")}>
        <div className="rounded-lg bg-hover px-3 py-1.5">
          <p className="font-medium">Components</p>
          <p className="text-[13px] text-ink-2">Buttons, forms, tables and charts.</p>
        </div>
        <div className="px-3 py-1.5">
          <p className="font-medium">Screens</p>
          <p className="text-[13px] text-ink-2">Whole pages, with their errors.</p>
        </div>
      </div>
    </div>
  ),
  tooltip: (
    <div className="grid justify-items-center gap-2">
      <span className="flex items-center gap-2 rounded-lg bg-ink px-2.5 py-1.5 text-[12.5px] leading-tight font-medium text-page shadow-(--elev-pop)">
        Copy code <span className="font-mono text-[11.5px] font-normal opacity-60">C</span>
      </span>
      <div className="flex gap-1.5">
        <Button variant="secondary" size="icon" aria-label="Save">
          <BookmarkIcon />
        </Button>
        <Button variant="secondary" size="icon" aria-label="Copy code" className="bg-hover">
          <CodeIcon />
        </Button>
        <Button variant="secondary" size="icon" aria-label="Copy link">
          <LinkIcon />
        </Button>
      </div>
    </div>
  ),
  toast: (
    <div className={cn(POPOVER, "flex w-72 items-center gap-3 p-4")}>
      <CircleCheckIcon className="size-4 text-ok-ink" />
      <div>
        <p className="font-medium">Saved for later</p>
        <p className="text-[13px] text-ink-2">Trend chart is in your library</p>
      </div>
      <Button size="xs" className="ms-auto">
        Undo
      </Button>
    </div>
  ),
  "hover-card": (
    <div className="grid justify-items-center gap-2">
      <div className={cn(POPOVER, "flex w-64 items-start gap-3 p-4")}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fill text-[12px] font-medium text-ink-2">MA</span>
        <div className="grid gap-0.5">
          <p className="font-medium">Mia Andersson</p>
          <p className="text-[13px] text-ink-2">Design lead. Draws the icons and their motion.</p>
        </div>
      </div>
      <p className="text-ink-2">
        Drawn by <span className="font-medium text-ink underline decoration-line-strong underline-offset-4">Mia Andersson</span>
      </p>
    </div>
  ),
  gradient: <Gradient {...FREE_GRADIENTS[0].look} speed={0} className="aspect-[16/10] w-full max-w-[320px] rounded-(--card-radius)" />,
};

export default function ComponentCard({ name }: { name: OpenCard }) {
  return OPEN[name];
}
