import { sql, type AnyColumn, type SQL } from "drizzle-orm"

/** Escape `%`, `_` and `\\` so a LIKE pattern matches them literally (use with `ESCAPE '\\'`). */
export function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, "\\$&")
}

/** Prefix match (`LIKE 'x%'`) with `%`, `_` and `\` in the term treated literally. */
export function startsWith(column: AnyColumn, prefix: string): SQL {
  return sql`${column} LIKE ${`${escapeLike(prefix)}%`} ESCAPE '\\'`
}
