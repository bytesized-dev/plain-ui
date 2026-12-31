import { ON_SALE, SALE } from "./pricing";
import { SALE_OVER } from "./sale-shown";

/*
 * A page is a file, the same for everyone and for weeks. So while a sale is set, each page has both prices in it,
 * and SALE_SCRIPT in <head> decides before the first paint which one shows: once the sale is over it puts
 * data-sale-over on <html>, also on a page that stays open. The `sale-over:` classes of globals.css and
 * components/site/sale.tsx read that.
 *
 * The clock of a computer can be wrong. So the form that leads to the checkout says which price the page showed. When
 * Polar has no sale any more, nobody is charged more: they are sent back here with ?buy=ended, and see the normal price.
 * Someone who then has to join first comes back with ?sale=over, and still sees it.
 */

/** A sale is set. It can be over by now, and only the browser knows that. */
export const HAS_SALE = ON_SALE && SALE.on;

/** The longest a timer can wait. */
const LONGEST = 2 ** 31 - 1;

export const SALE_SCRIPT = `(function(){var html=document.documentElement,ends=${HAS_SALE ? Date.parse(SALE.ends) : 0},ended=/[?&](buy=ended|sale=over)\\b/.test(location.search);
function look(){var left=ends-Date.now();if(ended||left<=0)html.setAttribute("${SALE_OVER}","");return left}
function wait(){var left=look();if(left>0)setTimeout(wait,Math.min(left,${LONGEST}))}
wait();addEventListener("pageshow",look);document.addEventListener("visibilitychange",look);
document.addEventListener("submit",function(e){var form=e.target;if(form.getAttribute("action")==="/api/buy"&&form.elements.sale)form.elements.sale.value=html.hasAttribute("${SALE_OVER}")?"over":"on"},true)})()`;
