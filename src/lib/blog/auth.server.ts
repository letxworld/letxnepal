/**
 * Development-time admin authentication for the blog write API.
 *
 * FAIL CLOSED: if BLOG_ADMIN_TOKEN is not configured, no write is possible.
 * The header carries a single shared token standing in for a real session;
 * when Supabase Auth is connected, replace actorFromRequest with the verified
 * session and keep the authorize() call — the capability check does not change.
 */
import { authorize, type Actor } from "@/lib/auth/roles";

export type AuthResult =
  | { ok: true; actor: Actor }
  | { ok: false; status: 401 | 503; error: string };

export function actorFromRequest(request: Request): AuthResult {
  const expected = process.env.BLOG_ADMIN_TOKEN;
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "Blog administration is not configured. Set BLOG_ADMIN_TOKEN to enable writes.",
    };
  }
  const supplied = request.headers.get("x-admin-token");
  if (!supplied || supplied !== expected) {
    return { ok: false, status: 401, error: "Invalid admin token." };
  }
  return { ok: true, actor: { userId: "blog-admin", role: "admin", domain: "blog" } };
}

export function requireBlogWrite(request: Request): AuthResult {
  const auth = actorFromRequest(request);
  if (!auth.ok) return auth;
  const decision = authorize(auth.actor, "blog:write");
  if (!decision.allowed) {
    return { ok: false, status: 401, error: `Blog write denied: ${decision.reason}.` };
  }
  return auth;
}
