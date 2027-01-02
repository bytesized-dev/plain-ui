/*
 * For <head> alone, in a file of its own so no page downloads it again as code. It has to hear the very first press on Back, which
 * can come before any other script is there.
 *
 * What opens over a page has an entry of its own in the history (components/site/item/steps.ts). Next takes it for the page under it
 * at another address. While that page is open that is right. After a reload it would ask for the one page at the address of the
 * other, keep what comes, and show it under the wrong address one step further back. So there the entry is loaded as its own page.
 * A second press stops the load that the first one began, so that one has to begin it again.
 *
 * While a page loads, a browser can go back without a word about it, also before this runs. So this looks for itself too: the entry
 * is then another one than what was loaded.
 *
 * It also keeps if someone came here with Back or Forward and not by a press on a link, for components/site/keep-place.ts.
 */
export const STEPS_SCRIPT = `(function(){var owed=false,nav=window.navigation;
function old(state){var step=state&&state.plainStep;return owed||!!step&&step.load!==performance.timeOrigin}
function again(){owed=true;location.reload()}
function left(){var from=nav&&nav.activation&&nav.activation.entry,loaded=performance.getEntriesByType("navigation")[0];return from&&nav.currentEntry?from.key!==nav.currentEntry.key:!!loaded&&new URL(loaded.name).pathname!==location.pathname}
function look(){if(!left())return;window.plainTravels=true;if(old(history.state))again()}
addEventListener("popstate",function(e){window.plainTravels=true;if(!old(e.state))return;e.stopImmediatePropagation();again()},true);
addEventListener("click",function(){window.plainTravels=false},true);
if(nav)nav.addEventListener("currententrychange",function(e){if(e.navigationType==="traverse")look()});
look()})()`;
