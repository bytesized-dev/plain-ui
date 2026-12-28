"use client"

import * as React from "react"

import { inkOn, type FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { MonitorIcon } from "@/components/icons/monitor"
import { SmartphoneIcon } from "@/components/icons/smartphone"
import { ParleyColor } from "@/components/parley/ui/color"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { CopyButton } from "@/components/ui/copy-button"

type ParleyEmbedKind = "page" | "popup" | "side" | "corner"
const KINDS: { value: ParleyEmbedKind; label: string; about: string }[] = [
  { value: "page", label: "In the page", about: "The form is a part of your page, where you put the code." },
  { value: "popup", label: "Popup", about: "A button opens the form over your page." },
  { value: "side", label: "Side panel", about: "A button opens the form beside your page." },
  { value: "corner", label: "Corner", about: "A button stays in the corner, and opens a small window over it." },
]
const BOXES = {
  popup: "width:min(900px,94vw);height:min(680px,90vh);border-radius:16px",
  side: "width:min(460px,100vw);height:100vh;max-height:none;margin:0 0 0 auto",
  corner: "width:min(400px,calc(100vw - 24px));height:min(600px,calc(100vh - 24px));margin:auto 12px 12px auto;border-radius:16px",
}

const safe = (text: string) => text.replace(/[&<>"]/g, (one) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[one]!)

/*
 * The code for another site. It is plain HTML: the browser's own dialog opens
 * the form, so the site loads no script of yours, and Escape closes it. Only a
 * form that opens by itself brings one line of script, and it does so once in a visit.
 */
function embedCode(kind: ParleyEmbedKind, { link, name, height, button, color, records, after }: { link: string; name: string; height: number; button: string; color: string; /** The form asks for a voice or a video, so the other site has to let it use the microphone and the camera. */ records?: boolean; /** Opens by itself after this many seconds. */ after?: number }) {
  const frame = (style: string) => `<iframe src="${safe(link)}" title="${safe(name)}" loading="lazy"${records ? ' allow="camera; microphone"' : ""} style="${style}"></iframe>`
  if (kind === "page") return frame(`width:100%;height:${height}px;border:0;border-radius:16px`)
  const place = kind === "corner" ? "position:fixed;right:20px;bottom:20px;z-index:9;border-radius:999px;box-shadow:0 6px 24px #0003" : "border-radius:10px"
  /* In a script a "<" could end it, so the link goes in without one. */
  const key = JSON.stringify(`seen ${link}`).replace(/</g, "\\u003c")
  return [
    `<button type="button" onclick="this.nextElementSibling.showModal()" style="padding:12px 20px;border:0;${place};background:${color};color:${inkOn(color)};font:inherit;cursor:pointer">${safe(button)}</button>`,
    `<dialog aria-label="${safe(name)}" style="${BOXES[kind]};padding:0;border:0;overflow:hidden">`,
    `  <form method="dialog"><button aria-label="Close" style="position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:10px;background:#fff;color:#222;font-size:20px;line-height:1;cursor:pointer">&times;</button></form>`,
    `  ${frame("width:100%;height:100%;border:0")}`,
    `</dialog>`,
    ...(after ? [`<script>(function(box){function seen(){try{sessionStorage.setItem(${key},1)}catch(e){}was=true}var was=false;try{was=!!sessionStorage.getItem(${key})}catch(e){}box.previousElementSibling.addEventListener("click",seen);setTimeout(function(){if(was)return;seen();box.showModal()},${after * 1000})})(document.currentScript.previousElementSibling)</script>`] : []),
  ].join("\n")
}

/** Puts the form on another site: four ways, a page to try each on, and the code to copy. */
function ParleyEmbed({ link, name, theme, first, records, className }: { link: string; name: string; theme: FormTheme; /** What the form starts with, for the page to try it on. */ first?: { title: string; button?: string }; /** The form asks for a voice or a video. */ records?: boolean; className?: string }) {
  const [kind, setKind] = React.useState<ParleyEmbedKind>("page")
  const [height, setHeight] = React.useState("600")
  const [button, setButton] = React.useState("Open the form")
  const [color, setColor] = React.useState(theme.button)
  const [after, setAfter] = React.useState("0")
  const [size, setSize] = React.useState<"computer" | "phone">("computer")
  const parts = { link, name, height: Math.min(2000, Math.max(300, Number(height) || 600)), button: button.trim() || "Open the form", color, records, after: Number(after) }
  const code = embedCode(kind, parts)
  /* What someone types shows once they rest, so the page under it does not load with every letter. */
  const newest = tryPage(embedCode(kind, { ...parts, link: STAND_IN, after: 0 }), theme, first?.title || name, first?.button || "Next")
  const [page, setPage] = React.useState(newest)
  React.useEffect(() => {
    const timer = setTimeout(() => setPage(newest), 250)
    return () => clearTimeout(timer)
  }, [newest])

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]", className)}>
      <div className="grid min-w-0 gap-4">
        <ParleySegment label="How it shows" className="w-full max-sm:grid max-sm:h-auto max-sm:grid-cols-2 lg:grid lg:h-auto lg:grid-cols-2" options={KINDS} value={kind} onValueChange={setKind} />
        <p className="text-ink-2">{KINDS.find((one) => one.value === kind)!.about}</p>
        {kind === "page" ? (
          <ParleyField key="height" label="Height in pixels" type="number" inputMode="numeric" min={300} max={2000} step={20} hint="From 300 to 2000." value={height} onChange={(event) => setHeight(event.target.value)} />
        ) : (
          <>
            <ParleyField key="button" label="Words on the button" maxLength={40} value={button} onChange={(event) => setButton(event.target.value)} />
            <ParleyColor label="Colour of the button" value={color} onValueChange={setColor} />
            <ParleySelect show label="Opens by itself" options={[{ value: "0", label: "Never" }, { value: "5", label: "After 5 seconds" }, { value: "15", label: "After 15 seconds" }, { value: "60", label: "After a minute" }]} value={after} onValueChange={setAfter} />
            {after !== "0" && <p className="text-[13px] text-ink-2">Once in a visit, so nobody has to close it twice.</p>}
          </>
        )}
      </div>
      <div className="grid min-w-0 gap-3 rounded-(--card-radius) bg-canvas p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-ink-2">{kind === "page" ? "On a page like yours" : "Press the button to try it"}</p>
          <ParleySegment label="Size of the page" className="max-sm:hidden" options={[{ value: "computer", label: "Computer", icon: <MonitorIcon /> }, { value: "phone", label: "Phone", icon: <SmartphoneIcon /> }]} value={size} onValueChange={setSize} />
        </div>
        {/* It runs the code itself, in a frame that can't reach this page. A new page gets a new frame, because Safari can keep the old one. */}
        <iframe key={page} title="A page with the form on it" sandbox="allow-scripts allow-forms" srcDoc={page} className={cn("mx-auto h-[440px] w-full rounded-[12px] border border-line bg-white", size === "phone" && "sm:w-[340px]")} />
      </div>
      <div className="grid min-w-0 gap-3 lg:col-span-2">
        <h2 className="text-[15px] font-semibold">The code</h2>
        <pre tabIndex={0} role="region" aria-label="The code" className="max-h-52 overflow-auto rounded-[12px] bg-fill p-3.5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap wrap-anywhere focus-ring-inset">
          {code}
        </pre>
        <CopyButton value={code} variant="outline" className="h-(--control) w-fit rounded-[11px] border-line-strong px-4 text-[14px] font-medium shadow-none">
          Copy the code
        </CopyButton>
      </div>
    </div>
  )
}

const STAND_IN = "stand-in:form"
/** A page of a site with the code on it. A still of the form stands in for the form, so trying it counts no visit. */
function tryPage(code: string, theme: FormTheme, title: string, button: string) {
  const form = `<!doctype html><html lang="en"><title>Form</title><body style="margin:0;min-height:100vh;display:grid;align-content:start;gap:20px;justify-items:${theme.align === "center" ? "center" : "start"};padding:72px 28px 28px;box-sizing:border-box;background:${theme.page};color:${theme.ink};font:22px/1.35 system-ui,sans-serif"><main style="display:contents"><h1 style="margin:0;font:inherit">${safe(title)}</h1><span style="padding:10px 20px;border-radius:10px;background:${theme.button};color:${inkOn(theme.button)};font-size:16px;font-weight:600">${safe(button)}</span></main></body></html>`
  const line = (width: string, height = 10) => `<div style="width:${width};height:${height}px;margin:12px 0;border-radius:99px;background:#e4e4e7"></div>`
  return `<!doctype html><html lang="en"><head><title>Your page</title><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:24px;background:#fff;font:15px/1.5 system-ui,sans-serif"><main>${line("38%", 20)}${line("100%")}${line("82%")}<div style="margin:22px 0">${code.replace(`src="${STAND_IN}" title="`, `srcdoc="${safe(form)}" title="`)}</div>${line("100%")}${line("94%")}${line("60%")}</main></body></html>`
}

export { embedCode, ParleyEmbed, type ParleyEmbedKind }
