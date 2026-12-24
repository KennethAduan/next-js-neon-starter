import { expect, test } from "bun:test"
import { SQLiteSyncDialect } from "drizzle-orm/sqlite-core"
import { user } from "@/lib/db/schema"
import { startsWith } from "@/lib/search/starts-with"

test("startsWith builds an escaped prefix LIKE", () => {
  const query = new SQLiteSyncDialect().sqlToQuery(
    startsWith(user.searchEmail, "50%_a\\b")
  )
  expect(query.sql).toBe(`"user"."searchEmail" LIKE ? ESCAPE '\\'`)
  expect(query.params).toEqual(["50\\%\\_a\\\\b%"])
})
