import { beforeEach, expect, mock, test } from "bun:test"
import { NextRequest } from "next/server"

const getSession = mock(async (): Promise<object | null> => null)
mock.module("@/features/auth/server/auth", () => ({
  auth: { api: { getSession } },
}))

const { verifyProxySession } = await import(
  "@/features/auth/server/verify-proxy-session"
)
const { proxy } = await import("@/proxy")

function request(path: string, cookie?: string) {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: cookie ? { cookie } : {},
  })
}

const COOKIE = "better-auth.session_token=token"

beforeEach(() => {
  getSession.mockClear()
  getSession.mockResolvedValue(null)
})

test("no cookie is a missing session", async () => {
  expect(await verifyProxySession(request("/login"))).toEqual({
    valid: false,
    reason: "missing",
  })
  expect(getSession).not.toHaveBeenCalled()
})

test("a cookie without a stored session is expired on auth pages", async () => {
  for (const path of ["/login", "/forgot-password"]) {
    expect(await verifyProxySession(request(path, COOKIE))).toEqual({
      valid: false,
      reason: "expired",
    })
  }
})

test("a stored session is valid on auth pages", async () => {
  getSession.mockResolvedValue({ user: {} })
  expect(await verifyProxySession(request("/login", COOKIE))).toEqual({
    valid: true,
  })
})

test("other routes only check that the cookie exists", async () => {
  expect(await verifyProxySession(request("/account", COOKIE))).toEqual({
    valid: true,
  })
  expect(getSession).not.toHaveBeenCalled()
})

test("the proxy clears a stale secure cookie and shows login", async () => {
  const response = await proxy(
    request("/login", "__Secure-better-auth.session_token=token")
  )
  expect(response.headers.get("location")).toBeNull()
  const deletion = response.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith("__Secure-better-auth.session_token=;"))
  expect(deletion).toContain("; Secure")
  expect(deletion).toContain("Path=/")
})

test("the proxy redirects a signed-in user away from login", async () => {
  getSession.mockResolvedValue({ user: {} })
  const response = await proxy(request("/login", COOKIE))
  expect(response.headers.get("location")).toBe("http://localhost:3000/")
})
