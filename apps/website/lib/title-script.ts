/*
 * Which words the headline of the home page had, so a reload goes on from there. The page is a file and always comes
 * with the first two, so this script runs right after the headline, before it is painted. It shows the ones that were
 * there last with a style, which the headline takes away when it has started (components/site/home-title.tsx).
 */
export const TITLE_KEY = "plain-title";
export const TITLE_STYLE = "plain-title-style";

export const titleScript = (agents: number, apps: number) => `(function(){try{
var turn=Number(localStorage.getItem("${TITLE_KEY}")),style=document.createElement("style");
if(!(turn>0))return;
var show=function(line,n){return "[data-title-"+line+"]{display:none!important}[data-title-"+line+'="'+n+'"]{display:flex!important}'};
style.id="${TITLE_STYLE}";
style.textContent=show("agent",Math.floor(turn/2)%${agents})+show("app",Math.ceil(turn/2)%${apps});
document.head.append(style)
}catch(e){}})()`;
