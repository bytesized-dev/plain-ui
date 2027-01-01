/*
 * Parts of the site can have an address of their own: the docs, such as https://docs.plainui.dev, which
 * NEXT_PUBLIC_DOCS_URL names, and the icons, such as https://icons.plainui.dev (NEXT_PUBLIC_ICONS_URL). It is the
 * same site under another name: the pages of a part belong at its address and every other page at SITE_URL.
 * Without the variables nothing moves.
 */
import { FACE_KEY } from "./accounts";
import { SITE_URL } from "./site";

export const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL || "";
export const ICONS_URL = process.env.NEXT_PUBLIC_ICONS_URL || "";

/** Where the docs and the icons are read, for links that are written out in full. */
export const DOCS_ORIGIN = DOCS_URL || SITE_URL;
export const ICONS_ORIGIN = ICONS_URL || SITE_URL;

export const DOCS_PATH = /^\/(docs|design-system)(\/|\.md$|$)/;
export const ICONS_PATH = /^\/icons(\/|\.md$|$)/;
/* Files, and what answers or draws for another page, are the same at every address. */
const EITHER = /^\/(api|mcp|view|_next)(\/|$)|\.[a-z0-9]+$/i;

/** A part with an address of its own: which pages are its, and the one at the front of it. */
export type Part = { url: string; path: RegExp; home: string };
export const partsAt = (docs = DOCS_URL, icons = ICONS_URL): Part[] =>
  [
    { url: docs, path: DOCS_PATH, home: "/docs" },
    { url: icons, path: ICONS_PATH, home: "/icons" },
  ].filter((part) => part.url);
export const PARTS = partsAt();

const partOf = (path: string) => PARTS.find((part) => part.path.test(path.split(/[#?]/)[0]));
/** The whole address of a page, for text that is read elsewhere. */
export const addressOf = (path: string) => `${partOf(path)?.url ?? SITE_URL}${path}`;
/** Where a link to a page leads from anywhere. It stays short where the page has no address of its own. */
export const hrefOf = (path: string) => `${partOf(path)?.url ?? ""}${path}`;

/** True in a browser that is at the address of a part, where nobody is signed in to the account server. */
export const onPartAddress = () => typeof window !== "undefined" && PARTS.some((part) => window.location.hostname === new URL(part.url).hostname);

/** Where an address should be instead, or nothing when it is where it belongs. */
export function otherAddress({ hostname, pathname, search, hash }: URL, site = SITE_URL, parts = PARTS) {
  const at = (origin: string, path = pathname) => `${origin}${path}${search}${hash}`;
  const here = parts.find((part) => new URL(part.url).hostname === hostname);
  if (!here && hostname !== new URL(site).hostname) return undefined;
  const owner = parts.find((part) => part.path.test(pathname));
  if (owner) return owner !== here && (pathname.endsWith(".md") || !EITHER.test(pathname)) ? at(owner.url) : undefined;
  if (!here) return undefined;
  if (pathname === "/") return at(here.url, here.home);
  return EITHER.test(pathname) ? undefined : at(site);
}

/*
 * The names the docs and the icons once had, such as docs.plainui.dev, can still point at the Worker. A visit
 * there goes to the same page of the site. A part with an address of its own keeps its name.
 */
const OLD: Record<string, string> = { docs: "/docs", icons: "/icons" };

export function retiredAddress({ hostname, pathname, search, hash }: URL, site = SITE_URL, parts = PARTS) {
  const main = new URL(site).hostname;
  const home = Object.entries(OLD).find(([name]) => hostname === `${name}.${main}`)?.[1];
  if (!home || parts.some((part) => new URL(part.url).hostname === hostname)) return undefined;
  if (EITHER.test(pathname) && !pathname.endsWith(".md")) return undefined;
  return `${site}${pathname === "/" ? home : pathname}${search}${hash}`;
}

/** The same for <head>, because most pages are files and never run the Worker. */
export function retiredScript(site = SITE_URL, parts = PARTS) {
  const main = new URL(site).hostname;
  if (/^localhost$|\.workers\.dev$/.test(main)) return "";
  const names = Object.entries(OLD).filter(([name]) => !parts.some((part) => new URL(part.url).hostname === `${name}.${main}`));
  if (!names.length) return "";
  return `(function(home,path){if(home&&!/^\\/view(\\/|$)/.test(path))location.replace("${site}"+(path==="/"?home:path)+location.search+location.hash)})(${JSON.stringify(Object.fromEntries(names.map(([name, home]) => [`${name}.${main}`, home])))}[location.hostname],location.pathname);`;
}

/*
 * What a browser keeps belongs to one address. So who is signed in, their picture and letters, and the
 * choice of light or dark go in cookies that every address can read. The name has the site's in it, because a cookie of
 * plainui.dev reaches staging.plainui.dev too.
 */
export const sharedName = (name: string, site = SITE_URL) => `${name}_${new URL(site).hostname}`;

export function share(name: string, value: string, site = SITE_URL) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${sharedName(name, site)}=${value}; Domain=${new URL(site).hostname}; Path=/; Max-Age=${value ? 60 * 60 * 24 * 182 : 0}; SameSite=Lax${secure}`;
}

/* The same rules as above, inlined for <head>, and then what was shared is put where the page looks for it. Keep the two in step. */
export function addressScript(site = SITE_URL, parts = PARTS, lookKey = "plain-look") {
  if (!parts.length) return "";
  const list = parts.map(({ url, path, home }) => `[${JSON.stringify(url)},${JSON.stringify(new URL(url).hostname)},${path},${JSON.stringify(home)}]`).join();
  const data = JSON.stringify([site, new URL(site).hostname, lookKey, sharedName("plain_who", site), sharedName("plain_look", site), FACE_KEY, sharedName("plain_face", site)]).slice(1, -1);
  return `(function(parts,site,main,key,who,look,faceKey,face){try{
var l=location,h=l.hostname,p=l.pathname,rest=l.search+l.hash,either=${EITHER},here,owner;
for(var i=0;i<parts.length;i++){if(parts[i][1]===h)here=parts[i];if(!owner&&parts[i][2].test(p))owner=parts[i]}
if(h!==main&&!here)return;
if(owner){if(owner!==here&&(/\\.md$/.test(p)||!either.test(p)))return l.replace(owner[0]+p+rest)}
else if(here){if(p==="/")return l.replace(here[0]+here[3]+rest);if(!either.test(p))return l.replace(site+p+rest)}
var read=function(name){var all=document.cookie.split("; ");for(var i=0;i<all.length;i++)if(all[i].indexOf(name+"=")===0)return all[i].slice(name.length+1)};
var keep=function(name,value,where){document.cookie=name+"="+value+"; Path=/; Max-Age="+(value?15724800:0)+"; SameSite=Lax"+(l.protocol==="https:"?"; Secure":"")+(where?"; Domain="+where:"")};
if(h===main)keep(who,read("plain_account")||"",main);else keep("plain_account",read(who)||"");
if(h===main){var f=JSON.parse(localStorage.getItem(faceKey)||"null");keep(face,read("plain_account")&&f?encodeURIComponent(JSON.stringify({letters:f.letters,picture:f.picture})):"",main)}
else{var to=read(face),had=JSON.parse(localStorage.getItem(faceKey)||"null");if(!to)localStorage.removeItem(faceKey);else{var next=JSON.parse(decodeURIComponent(to));if(!had||had.letters!==next.letters||had.picture!==next.picture)localStorage.setItem(faceKey,decodeURIComponent(to))}}
var shared=read(look);
if(shared)localStorage.setItem(key,decodeURIComponent(shared));else if(localStorage.getItem(key))keep(look,encodeURIComponent(localStorage.getItem(key)),main)
}catch(e){}})([${list}],${data})`;
}
