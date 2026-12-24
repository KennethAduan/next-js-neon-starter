// Drizzle schema — local SQLite + Better Auth core tables + app models.
// Run: bun run db:generate && bun run db:migrate
import { sql } from "drizzle-orm"
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core"

const timestamp = (name: string) => integer(name, { mode: "timestamp_ms" })

/** DB-level default so raw SQL inserts work too (Unix ms, matches `timestamp_ms`). */
const now = sql`(cast(unixepoch('subsecond') * 1000 as integer))`

const createdAt = () => timestamp("createdAt").notNull().default(now)

const updatedAt = () =>
  timestamp("updatedAt")
    .notNull()
    .default(now)
    .$onUpdate(() => new Date())

export const user = sqliteTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: integer("emailVerified", { mode: "boolean" })
      .notNull()
      .default(false),
    image: text("image"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),

    firstName: text("firstName").notNull().default(""),
    lastName: text("lastName").notNull().default(""),
    phoneNumber: text("phoneNumber").notNull().default(""),
    /** SQLite has no scalar lists, so roles are stored as a JSON string. */
    roles: text("roles").notNull().default("[]"),
    searchFirstName: text("searchFirstName").notNull().default(""),
    searchLastName: text("searchLastName").notNull().default(""),
    searchFullName: text("searchFullName").notNull().default(""),
    searchEmail: text("searchEmail").notNull().default(""),
  },
  (t) => [
    index("user_searchFullName_idx").on(t.searchFullName),
    index("user_searchEmail_idx").on(t.searchEmail),
    index("user_searchFirstName_idx").on(t.searchFirstName),
    index("user_searchLastName_idx").on(t.searchLastName),
  ]
)

export const session = sqliteTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expiresAt").notNull(),
    token: text("token").notNull().unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: text("ipAddress"),
    userAgent: text("userAgent"),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" }),
  },
  (t) => [index("session_userId_idx").on(t.userId)]
)

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("accountId").notNull(),
    providerId: text("providerId").notNull(),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" }),
    accessToken: text("accessToken"),
    refreshToken: text("refreshToken"),
    idToken: text("idToken"),
    accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
    refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_userId_idx").on(t.userId)]
)

export const verification = sqliteTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)]
)

export const client = sqliteTable(
  "client",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    fullName: text("fullName").notNull(),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    nationality: text("nationality"),
    totalInvested: real("totalInvested").notNull().default(0),
    totalActiveInvestments: integer("totalActiveInvestments")
      .notNull()
      .default(0),
    status: text("status", { enum: ["active", "inactive", "blacklisted"] })
      .notNull()
      .default("active"),
    searchFullName: text("searchFullName").notNull().default(""),
    searchEmail: text("searchEmail"),
    searchPhone: text("searchPhone"),
    notes: text("notes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("client_searchFullName_idx").on(t.searchFullName),
    index("client_searchEmail_idx").on(t.searchEmail),
    index("client_searchPhone_idx").on(t.searchPhone),
    index("client_status_idx").on(t.status),
  ]
)

export type ClientRow = typeof client.$inferSelect
