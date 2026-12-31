/**
 * For <head> alone. A page comes in pieces, some of them just after it has loaded, and an empty place of another height
 * waits for each. After a reload the browser is far down already, holds on to what is under that place, and moves the
 * page with it, further down each time. So it holds on to nothing until someone does something on the page.
 */
export const STILL_SCRIPT = `(function(s,all){s.setProperty("overflow-anchor","none");function go(){s.removeProperty("overflow-anchor");all.forEach(function(e){removeEventListener(e,go,true)})}all.forEach(function(e){addEventListener(e,go,{capture:true,passive:true})})})(document.documentElement.style,["wheel","touchstart","pointerdown","keydown"])`;
