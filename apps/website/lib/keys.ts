/*
 * Whether someone is going through the page by keyboard: from a Tab, or an arrow outside of a field, until the next
 * press of a pointer. Only then is the focus outlined (app/site.css), so none is left behind after a click or after
 * a window that was closed. KEYS_SCRIPT runs in <head>.
 */
export const KEYS_SCRIPT = `(function(){var h=document.documentElement;addEventListener("keydown",function(e){if(e.key==="Tab"||/^(Arrow|Home|End|Page)/.test(e.key)&&!(e.target&&e.target.closest&&e.target.closest("input,textarea,[contenteditable]")))h.setAttribute("data-keyboard","")},true);addEventListener("pointerdown",function(){h.removeAttribute("data-keyboard")},true)})()`;
