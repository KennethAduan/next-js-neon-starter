"use server"

import {
  evaluate,
  sortRows,
  type TableQuery,
} from "@/lib/tablewright"
import { MOCK_USERS, type User } from "../_mock/users"

export type GetUsersResult = {
  data: User[]
  pageCount: number
  rowCount: number
}

const USER_KEYS = new Set<string>([
  "id",
  "name",
  "email",
  "status",
  "role",
  "age",
  "createdAt",
])

function getUserValue(user: User, column: string): unknown {
  if (!USER_KEYS.has(column)) return undefined
  const value = user[column as keyof User]
  if (column === "createdAt" && typeof value === "string") {
    return new Date(`${value}T00:00:00.000Z`)
  }
  return value
}

export async function getUsers(query: TableQuery): Promise<GetUsersResult> {
  // Public demo data, deliberately not auth-gated: this page teaches the
  // React Query pattern, not authorization. See /test-ui/auth for that.

  await new Promise((resolve) => setTimeout(resolve, 400))

  const filtered = MOCK_USERS.filter((user) =>
    evaluate(user, query.where, getUserValue)
  )
  const sorted = sortRows(
    filtered,
    query.orderBy.map(({ column, direction }) => ({
      id: column,
      desc: direction === "desc",
    })),
    getUserValue
  )
  const rowCount = sorted.length
  const pageCount = Math.max(1, Math.ceil(rowCount / query.limit))
  const data = sorted.slice(query.offset, query.offset + query.limit)

  return { data, pageCount, rowCount }
}
