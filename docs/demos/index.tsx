"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import { later } from "@/lib/later";

/*
 * One module per demo, loaded by name. A page that shows one component gets the
 * code of that component and not of the others.
 * This file has to stay a client component. A server page that imports the
 * list would send every one of them.
 */
/*
 * On the way from another page React would hold a demo back 0.3 s after its file is here, so there it is `later`.
 * A page that the server draws takes `dynamic`, which asks for the file early. Each demo then has its file twice in
 * the build, so the examples further down the page don't do this.
 */
const demo = (load: () => Promise<{ default: ComponentType }>, FromServer: ComponentType) => later(load, undefined, FromServer);

const DEMOS: Record<string, ComponentType> = {
  button: demo(() => import("./button"), dynamic(() => import("./button"))),
  "copy-button": demo(() => import("./copy-button"), dynamic(() => import("./copy-button"))),
  "toggle-group": demo(() => import("./toggle-group"), dynamic(() => import("./toggle-group"))),
  kbd: demo(() => import("./kbd"), dynamic(() => import("./kbd"))),
  input: demo(() => import("./input"), dynamic(() => import("./input"))),
  textarea: demo(() => import("./textarea"), dynamic(() => import("./textarea"))),
  label: demo(() => import("./label"), dynamic(() => import("./label"))),
  select: demo(() => import("./select"), dynamic(() => import("./select"))),
  checkbox: demo(() => import("./checkbox"), dynamic(() => import("./checkbox"))),
  switch: demo(() => import("./switch"), dynamic(() => import("./switch"))),
  dialog: demo(() => import("./dialog"), dynamic(() => import("./dialog"))),
  sheet: demo(() => import("./sheet"), dynamic(() => import("./sheet"))),
  popover: demo(() => import("./popover"), dynamic(() => import("./popover"))),
  "dropdown-menu": demo(() => import("./dropdown-menu"), dynamic(() => import("./dropdown-menu"))),
  tooltip: demo(() => import("./tooltip"), dynamic(() => import("./tooltip"))),
  command: demo(() => import("./command"), dynamic(() => import("./command"))),
  toast: demo(() => import("./toast"), dynamic(() => import("./toast"))),
  tabs: demo(() => import("./tabs"), dynamic(() => import("./tabs"))),
  breadcrumb: demo(() => import("./breadcrumb"), dynamic(() => import("./breadcrumb"))),
  sidebar: demo(() => import("./sidebar"), dynamic(() => import("./sidebar"))),
  badge: demo(() => import("./badge"), dynamic(() => import("./badge"))),
  avatar: demo(() => import("./avatar"), dynamic(() => import("./avatar"))),
  card: demo(() => import("./card"), dynamic(() => import("./card"))),
  alert: demo(() => import("./alert"), dynamic(() => import("./alert"))),
  accordion: demo(() => import("./accordion"), dynamic(() => import("./accordion"))),
  collapsible: demo(() => import("./collapsible"), dynamic(() => import("./collapsible"))),
  "code-block": demo(() => import("./code-block"), dynamic(() => import("./code-block"))),
  "log-view": demo(() => import("./log-view"), dynamic(() => import("./log-view"))),
  "diff-view": demo(() => import("./diff-view"), dynamic(() => import("./diff-view"))),
  "code-editor": demo(() => import("./code-editor"), dynamic(() => import("./code-editor"))),
  "json-tree": demo(() => import("./json-tree"), dynamic(() => import("./json-tree"))),
  "data-grid": demo(() => import("./data-grid"), dynamic(() => import("./data-grid"))),
  skeleton: demo(() => import("./skeleton"), dynamic(() => import("./skeleton"))),
  separator: demo(() => import("./separator"), dynamic(() => import("./separator"))),
  "scroll-area": demo(() => import("./scroll-area"), dynamic(() => import("./scroll-area"))),
  field: demo(() => import("./field"), dynamic(() => import("./field"))),
  "radio-group": demo(() => import("./radio-group"), dynamic(() => import("./radio-group"))),
  slider: demo(() => import("./slider"), dynamic(() => import("./slider"))),
  "number-field": demo(() => import("./number-field"), dynamic(() => import("./number-field"))),
  "money-input": demo(() => import("./money-input"), dynamic(() => import("./money-input"))),
  "input-otp": demo(() => import("./input-otp"), dynamic(() => import("./input-otp"))),
  "input-group": demo(() => import("./input-group"), dynamic(() => import("./input-group"))),
  "search-field": demo(() => import("./search-field"), dynamic(() => import("./search-field"))),
  combobox: demo(() => import("./combobox"), dynamic(() => import("./combobox"))),
  autocomplete: demo(() => import("./autocomplete"), dynamic(() => import("./autocomplete"))),
  "tag-input": demo(() => import("./tag-input"), dynamic(() => import("./tag-input"))),
  calendar: demo(() => import("./calendar"), dynamic(() => import("./calendar"))),
  "date-picker": demo(() => import("./date-picker"), dynamic(() => import("./date-picker"))),
  "file-upload": demo(() => import("./file-upload"), dynamic(() => import("./file-upload"))),
  form: demo(() => import("./form"), dynamic(() => import("./form"))),
  composer: demo(() => import("./composer"), dynamic(() => import("./composer"))),
  "button-group": demo(() => import("./button-group"), dynamic(() => import("./button-group"))),
  toggle: demo(() => import("./toggle"), dynamic(() => import("./toggle"))),
  "alert-dialog": demo(() => import("./alert-dialog"), dynamic(() => import("./alert-dialog"))),
  "hover-card": demo(() => import("./hover-card"), dynamic(() => import("./hover-card"))),
  drawer: demo(() => import("./drawer"), dynamic(() => import("./drawer"))),
  "context-menu": demo(() => import("./context-menu"), dynamic(() => import("./context-menu"))),
  pagination: demo(() => import("./pagination"), dynamic(() => import("./pagination"))),
  "navigation-menu": demo(() => import("./navigation-menu"), dynamic(() => import("./navigation-menu"))),
  menubar: demo(() => import("./menubar"), dynamic(() => import("./menubar"))),
  stepper: demo(() => import("./stepper"), dynamic(() => import("./stepper"))),
  table: demo(() => import("./table"), dynamic(() => import("./table"))),
  "data-table": demo(() => import("./data-table"), dynamic(() => import("./data-table"))),
  spinner: demo(() => import("./spinner"), dynamic(() => import("./spinner"))),
  gradient: demo(() => import("./gradient"), dynamic(() => import("./gradient"))),
  progress: demo(() => import("./progress"), dynamic(() => import("./progress"))),
  meter: demo(() => import("./meter"), dynamic(() => import("./meter"))),
  "empty-state": demo(() => import("./empty-state"), dynamic(() => import("./empty-state"))),
  stat: demo(() => import("./stat"), dynamic(() => import("./stat"))),
  "trend-chart": demo(() => import("./trend-chart"), dynamic(() => import("./trend-chart"))),
  "qr-code": demo(() => import("./qr-code"), dynamic(() => import("./qr-code"))),
  timeline: demo(() => import("./timeline"), dynamic(() => import("./timeline"))),
  "tree-view": demo(() => import("./tree-view"), dynamic(() => import("./tree-view"))),
  carousel: demo(() => import("./carousel"), dynamic(() => import("./carousel"))),
  resizable: demo(() => import("./resizable"), dynamic(() => import("./resizable"))),
  "key-reveal": demo(() => import("./key-reveal"), dynamic(() => import("./key-reveal"))),
  "setup-steps": demo(() => import("./setup-steps"), dynamic(() => import("./setup-steps"))),
  "upload-tray": demo(() => import("./upload-tray"), dynamic(() => import("./upload-tray"))),
  "photo-viewer": demo(() => import("./photo-viewer"), dynamic(() => import("./photo-viewer"))),
  "quiet-dial": demo(() => import("./quiet-dial"), dynamic(() => import("./quiet-dial"))),
  "swipe-row": demo(() => import("./swipe-row"), dynamic(() => import("./swipe-row"))),
  "compare-photos": demo(() => import("./compare-photos"), dynamic(() => import("./compare-photos"))),
  "date-ribbon": demo(() => import("./date-ribbon"), dynamic(() => import("./date-ribbon"))),
  "quick-add": demo(() => import("./quick-add"), dynamic(() => import("./quick-add"))),
  "download-button": demo(() => import("./download-button"), dynamic(() => import("./download-button"))),
  "open-hours": demo(() => import("./open-hours"), dynamic(() => import("./open-hours"))),
  "verify-code": demo(() => import("./verify-code"), dynamic(() => import("./verify-code"))),
  "sync-pill": demo(() => import("./sync-pill"), dynamic(() => import("./sync-pill"))),
  "promo-code": demo(() => import("./promo-code"), dynamic(() => import("./promo-code"))),
  "hold-delete": demo(() => import("./hold-delete"), dynamic(() => import("./hold-delete"))),
  "undo-send": demo(() => import("./undo-send"), dynamic(() => import("./undo-send"))),
  "invite-people": demo(() => import("./invite-people"), dynamic(() => import("./invite-people"))),
  "response-bars": demo(() => import("./response-bars"), dynamic(() => import("./response-bars"))),
  "vote-list": demo(() => import("./vote-list"), dynamic(() => import("./vote-list"))),
  "password-field": demo(() => import("./password-field"), dynamic(() => import("./password-field"))),
};

/** The live preview for one component, by registry name. The page opens without waiting for its code. */
export function Demo({ name }: { name: string }) {
  const Preview = DEMOS[name];
  return Preview ? <Preview /> : null;
}
