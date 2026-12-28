export const APPEARANCE_KEY = "plain-look"

/**
 * Put it in a <script> at the top of the layout. It sets light or dark before
 * the first paint, so a page never flashes in the other one.
 */
export const APPEARANCE_SCRIPT = `(function(){try{var m=(JSON.parse(localStorage.getItem("${APPEARANCE_KEY}")||"{}")||{}).mode;if(m==="light"||m==="dark"){var h=document.documentElement;h.classList.toggle("dark",m==="dark");h.style.colorScheme=m}}catch(e){}})()`
