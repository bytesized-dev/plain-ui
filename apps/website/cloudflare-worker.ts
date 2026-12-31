/*
 * The only code that runs on Cloudflare. Pages, pictures and registry files are
 * sent as they are and never come here: wrangler.jsonc lists the paths that
 * do. The files of the icons and of the parts of a product are the exception: they are
 * kept in packs (lib/packs.ts). So are the videos, which Safari asks for in parts (lib/ranges.ts). The kit's sources ride along as files, which node:fs reads under /bundle.
 */
import { DELETE, GET, OPTIONS, POST } from "@/app/mcp/route.server";
import { asksLanding, forwardedPath, JOIN_LIST, LEAVE_LIST, MEMBER_HOME, WHO_COOKIE } from "@/lib/accounts";
import { answerAccounts } from "@/lib/address-account";
import { otherAddress, retiredAddress } from "@/lib/addresses";
import { answerList, type EmailList } from "@/lib/email-list";
import { answerFromPack } from "@/lib/packs";
import { answerPart } from "@/lib/ranges";

const methods: Record<string, (request: Request) => Response | Promise<Response>> = { DELETE, GET, OPTIONS, POST };

type Service = { fetch: (request: Request) => Promise<Response> };
/* The live site has the list of emails and no accounts, and staging the other way round (wrangler.jsonc). */
type Env = { ACCOUNTS?: Service; ASSETS: Service } & Partial<EmailList>;

const missing = () => Response.json({ error: "Not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });

const worker = {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    /*
     * The docs and the icons have addresses of their own (lib/addresses.ts). Only a visit is redirected: what a
     * page asks for behind the scenes stays, because a browser stops it from following to another address.
     * The names they once had lead to the site in the same way.
     */
    const moved = (request.method === "GET" || request.method === "HEAD") && request.headers.get("Sec-Fetch-Dest") !== "empty" && (otherAddress(url) || retiredAddress(url));
    if (moved) return Response.redirect(moved, url.pathname === "/" ? 307 : 308);
    /* The home page of someone who is signed in. It only saves them a page that is not for them: what a page asks for behind the scenes stays as it is. */
    if (url.pathname === "/" && request.method === "GET" && request.headers.get("Sec-Fetch-Dest") !== "empty" && !asksLanding(url.search) && WHO_COOKIE.test(request.headers.get("Cookie") ?? ""))
      return new Response(null, { status: 302, headers: { Location: `${MEMBER_HOME}${url.search}`, "Cache-Control": "no-store" } });
    const forwarded = forwardedPath(url.pathname);
    if (url.pathname === JOIN_LIST || url.pathname === LEAVE_LIST) {
      const { EMAILS, TRIES } = env;
      return EMAILS && TRIES ? answerList(request, { EMAILS, TRIES }, url.pathname === LEAVE_LIST) : missing();
    }
    if (forwarded) {
      const accounts = env.ACCOUNTS;
      if (!accounts) return missing();
      /* A redirect to the payment page or to Google is for the browser to follow. */
      return answerAccounts(request, (one) => {
        const to = new URL(one.url);
        to.pathname = forwarded;
        return accounts.fetch(new Request(to, new Request(one, { redirect: "manual" })));
      });
    }
    if (url.pathname.endsWith(".mp4")) return answerPart(request, (one) => env.ASSETS.fetch(one));
    /* What is not in a pack, such as the page of a whole product, is answered as on any other address. */
    if (/^\/(icon-sounds\/|icons\/|gradients\/|thumbs\/gradient-|products\/[^/]+\/|r\/icon-|api\/items\/(icon|gradient)\/)/.test(url.pathname)) return (await answerFromPack(request, (path) => env.ASSETS.fetch(new Request(new URL(path, url))))) ?? env.ASSETS.fetch(request);
    if (url.pathname !== "/mcp") return env.ASSETS.fetch(request);
    const answer = methods[request.method === "HEAD" ? "GET" : request.method];
    return answer ? answer(request) : new Response(null, { status: 405, headers: { Allow: Object.keys(methods).join(", ") } });
  },
};

export default worker;
