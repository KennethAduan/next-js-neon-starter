"use server"

import { authActionClient } from "@/lib/safe.action"
import { type Client } from "@/features/clients/schema/clients.schema"
import { mergeById } from "@/lib/search/merge-by-id"
import { prefixBounds } from "@/lib/search/prefix-bounds"
import { throwSearchActionError } from "@/lib/search/throw-search-action-error"
import { startsWith } from "@/lib/search/starts-with"
import { db } from "@/lib/db"
import { client, type ClientRow } from "@/lib/db/schema"
import { and, asc, eq } from "drizzle-orm"
import { z } from "zod"

const SEARCH_FIELDS = ["searchFullName", "searchEmail", "searchPhone"] as const

const SearchClientsInputSchema = z.object({
  term: z.string().trim().min(1, { message: "Search term is required" }),
  status: z.enum(["active", "inactive", "blacklisted"]).optional(),
  limit: z.number().int().positive().max(50).default(25),
})

export type SearchClientsInput = z.infer<typeof SearchClientsInputSchema>

function mapClient(row: ClientRow): Client {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
    address: row.address ?? undefined,
    nationality: row.nationality ?? undefined,
    totalInvested: row.totalInvested,
    totalActiveInvestments: row.totalActiveInvestments,
    status: row.status,
    searchFullName: row.searchFullName,
    searchEmail: row.searchEmail ?? undefined,
    searchPhone: row.searchPhone ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

async function queryClientsByPrefixField(
  field: (typeof SEARCH_FIELDS)[number],
  start: string,
  limit: number,
  status?: SearchClientsInput["status"]
) {
  const clients = await db
    .select()
    .from(client)
    .where(
      and(
        startsWith(client[field], start),
        status ? eq(client.status, status) : undefined
      )
    )
    .orderBy(asc(client[field]))
    .limit(limit)

  return clients.map(mapClient)
}

/**
 * Prefix-search clients across name/email/phone, merge by id.
 */
export async function searchClients(
  input: SearchClientsInput
): Promise<Client[]> {
  const { term, status, limit } = SearchClientsInputSchema.parse(input)
  const digitsOnly = term.replace(/\D/g, "")
  const { start } = prefixBounds(term)
  const phoneBounds = digitsOnly ? prefixBounds(digitsOnly) : null

  const batches = await Promise.all(
    SEARCH_FIELDS.map((field) => {
      if (field === "searchPhone") {
        if (!phoneBounds) return Promise.resolve([] as Client[])
        return queryClientsByPrefixField(
          field,
          phoneBounds.start,
          limit,
          status
        )
      }
      return queryClientsByPrefixField(field, start, limit, status)
    })
  )

  return mergeById(batches, limit)
}

export const searchClientsAction = authActionClient
  .metadata({ actionName: "searchClients" })
  .inputSchema(SearchClientsInputSchema)
  .action(async ({ parsedInput }) => {
    try {
      const clients = await searchClients(parsedInput)
      return { success: true as const, clients }
    } catch (error) {
      throwSearchActionError(error, "Failed to search clients")
    }
  })
