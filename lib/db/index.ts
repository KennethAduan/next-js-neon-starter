import Database from "better-sqlite3"
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3"
import * as schema from "./schema"

type Db = BetterSQLite3Database<typeof schema>

const globalForDb = globalThis as unknown as { db: Db | undefined }

function createDb(): Db {
  return drizzle(new Database("dev.db"), { schema })
}

export const db = globalForDb.db ?? createDb()

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db
}
