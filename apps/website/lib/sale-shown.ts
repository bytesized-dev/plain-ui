/** On <html> once the sale is over, and also when none is set. SALE_SCRIPT of lib/sale.ts puts it there. */
export const SALE_OVER = "data-sale-over";

/** Whether the page shows the price of the sale right now. Only in a browser. It has a file of its own because every page loads it, for the checkout after joining. */
export const showsSale = () => !document.documentElement.hasAttribute(SALE_OVER);
