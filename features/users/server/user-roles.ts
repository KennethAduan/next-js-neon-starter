import { sql, type SQL } from "drizzle-orm"
import { user } from "@/lib/db/schema"
import { escapeLike } from "@/lib/search/starts-with"

/** SQLite has no scalar lists, so roles are stored as a JSON string. */
export type UserRolesColumn = string

export function serializeRoles(roles: string[]): UserRolesColumn {
  return JSON.stringify(roles)
}

export function parseRoles(roles: UserRolesColumn): string[] {
  try {
    const parsed: unknown = JSON.parse(roles)
    return Array.isArray(parsed)
      ? parsed.filter((role): role is string => typeof role === "string")
      : []
  } catch {
    return []
  }
}

/** LIKE, not instr: keeps the ASCII case-insensitive match the role filter always had. */
export function rolesFilter(role: string): SQL {
  const pattern = `%${escapeLike(JSON.stringify(role))}%`
  return sql`${user.roles} LIKE ${pattern} ESCAPE '\\'`
}
