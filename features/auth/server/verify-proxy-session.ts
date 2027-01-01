import { getSessionCookie } from "better-auth/cookies"
import type { NextRequest } from "next/server"
import { isAuthPath } from "@/features/auth/auth.routes"
import { auth } from "@/features/auth/server/auth"

type ProxySessionResult =
  | { valid: true }
  | { valid: false; reason: "missing" | "expired" }

/**
 * Cookie presence only, except on auth pages: a cookie whose session is gone
 * must not redirect the user away from login.
 * Authoritative checks stay in getServerSession / authActionClient.
 */
export async function verifyProxySession(
  request: NextRequest
): Promise<ProxySessionResult> {
  const sessionCookie = getSessionCookie(request)

  if (!sessionCookie) {
    return { valid: false, reason: "missing" }
  }

  if (isAuthPath(request.nextUrl.pathname)) {
    const session = await auth.api.getSession({
      headers: request.headers,
      query: { disableRefresh: true },
    })
    if (!session) {
      return { valid: false, reason: "expired" }
    }
  }

  return { valid: true }
}
