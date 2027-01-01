import { describe, expect, test } from "bun:test"
import { SQLiteSyncDialect } from "drizzle-orm/sqlite-core"
import {
  parseRoles,
  rolesFilter,
  serializeRoles,
} from "@/features/users/server/user-roles"

describe("serializeRoles / parseRoles", () => {
  test("round-trips a role list through the JSON column", () => {
    expect(serializeRoles(["admin", "staff"])).toBe('["admin","staff"]')
    expect(parseRoles(serializeRoles(["admin", "staff"]))).toEqual([
      "admin",
      "staff",
    ])
  })

  test("parseRoles tolerates bad column data", () => {
    expect(parseRoles("not json")).toEqual([])
    expect(parseRoles('{"a":1}')).toEqual([])
    expect(parseRoles('["admin",1,null]')).toEqual(["admin"])
  })
})

describe("rolesFilter", () => {
  test("matches the quoted role inside the JSON column", () => {
    const query = new SQLiteSyncDialect().sqlToQuery(rolesFilter("admin"))
    expect(query.sql).toBe(`"user"."roles" LIKE ? ESCAPE '\\'`)
    expect(query.params).toEqual(['%"admin"%'])
  })

  test("escapes LIKE wildcards in the role", () => {
    const query = new SQLiteSyncDialect().sqlToQuery(rolesFilter("a_b%"))
    expect(query.params).toEqual(['%"a\\_b\\%"%'])
  })
})
