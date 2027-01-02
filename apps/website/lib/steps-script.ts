/*
 * For <head> alone, in a file of its own so no page downloads it again as code. It has to hear the very first press on Back, which
 * can come before any other script is there.
 *
 * What opens over a page has an entry of its own in the history (components/site/item/steps.ts). Next takes it for the page under it
 * at another address. While that page is open that is right. After a reload it would ask for the one page at the address of the
 * other, keep what comes, and show it under the wrong address one step further back. So there the entry is loaded as its own page.
 * A second press stops the load that the first one began, so that one has to begin it again.
 *
 * It also keeps if someone came here with Back or Forward and not by a press on a link, for components/site/keep-place.ts.
 */
export const STEPS_SCRIPT = `(function(){var owed=false;
addEventListener("popstate",function(e){window.plainTravels=true;var step=e.state&&e.state.plainStep;if(!owed&&(!step||step.load===performance.timeOrigin))return;owed=true;e.stopImmediatePropagation();location.reload()},true);
addEventListener("click",function(){window.plainTravels=false},true)})()`;
