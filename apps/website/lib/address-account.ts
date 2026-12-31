/*
 * The menu under someone's picture asks the account server, which only the site's own address
 * can reach with their session. So the Worker lets the address of a part, such as the docs or the icons, ask the
 * site for a few things and nothing else: who is signed in, signing out, saving an icon, the icons by email, and the drawings of the Pro icons.
 */
import { PARTS } from "./addresses";
import { SITE_URL } from "./site";

const OPEN: Record<string, string[]> = { "/api/account": ["GET"], "/api/auth/sign-out": ["POST"], "/api/send-icons": ["POST"], "/api/pro-icons": ["GET"] };
const SAVED_ICON = /^\/api\/account\/saved\/icons\/[a-z0-9-]+$/;

export async function answerAccounts(request: Request, forward: (request: Request) => Promise<Response>, site = SITE_URL, others = PARTS.map((part) => part.url)) {
  const { origin, pathname } = new URL(request.url);
  const from = request.headers.get("Origin");
  const methods = OPEN[pathname] ?? (SAVED_ICON.test(pathname) ? ["PUT", "DELETE"] : []);
  const asked = request.method === "OPTIONS" ? request.headers.get("Access-Control-Request-Method") : request.method;
  if (!asked || !methods.includes(asked) || !from || !others.some((one) => new URL(one).origin === from) || origin !== new URL(site).origin) return forward(request);

  const allow = { "Access-Control-Allow-Origin": from, "Access-Control-Allow-Credentials": "true", Vary: "Origin" };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...allow, "Access-Control-Allow-Methods": asked, "Access-Control-Allow-Headers": "Content-Type, Authorization" } });
  /* The account server only acts for pages of the site, and every address is the same site. */
  const headers = new Headers(request.headers);
  headers.set("Origin", origin);
  const answered = await forward(new Request(request, { headers }));
  const answer = new Response(answered.body, answered);
  for (const [name, value] of Object.entries(allow)) answer.headers.set(name, value);
  return answer;
}
