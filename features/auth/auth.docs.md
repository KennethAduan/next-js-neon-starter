# Authentication Feature Documentation

## Overview

Better Auth email/password with Drizzle session storage (local SQLite; Neon after `strip-to-starter`). Proxy does optimistic cookie presence check, and validates the session only on auth pages. Protected layout and `authActionClient` do authoritative session validation.

## File Structure

```
proxy.ts
features/auth/
├── auth.routes.ts
├── auth.docs.md
├── actions/
│   ├── login.action.ts
│   └── account.action.ts
├── atom/User.auth.atom.ts
├── client/auth-client.ts
├── components/
├── hooks/
├── pages/
└── server/
    ├── auth.ts                 # betterAuth config
    ├── session.server.ts       # getServerSession / deleteServerSession
    └── verify-proxy-session.ts # cookie presence; real session check on auth pages
app/api/auth/[...all]/route.ts  # Better Auth handler
```

## Flows

### Login

1. `useLoginForm` submits email/password to `LoginAction`.
2. `LoginAction` calls `auth.api.signInEmail` (sets cookies via `nextCookies`).
3. Loads user profile from Drizzle and returns to client atom.

### Logout

1. `LogoutDialog` calls `LogoutAction` first (session cookie still present).
2. On success: `authClient.signOut` (ignore errors), clear jotai atom, redirect home.
3. Do **not** client-sign-out before the server action — proxy will redirect the
   action POST from a protected path to `/login` HTML and the client throws
   "An unexpected response was received from the server."

### Password change

1. `changePasswordAction` uses `auth.api.changePassword` with `revokeOtherSessions`.
2. Signs out and forces re-login.

## Defense in depth

- Proxy: cookie presence only (`getSessionCookie`) on protected routes. On auth pages
  it calls `auth.api.getSession`, and clears a cookie whose session no longer exists.
- Layout / DAL: `auth.api.getSession`.
- Mutations: `authActionClient` middleware.
