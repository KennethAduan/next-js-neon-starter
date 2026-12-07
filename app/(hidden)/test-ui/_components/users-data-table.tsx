"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { DataTable } from "@/components/tablewright/data-table/data-table"
import { DataTablePagination } from "@/components/tablewright/data-table/data-table-pagination"
import { DataTableSkeleton } from "@/components/tablewright/data-table/data-table-skeleton"
import { DataTableToolbar } from "@/components/tablewright/data-table/data-table-toolbar"
import { DataTableViewOptions } from "@/components/tablewright/data-table/data-table-view-options"
import {
  useDataTable,
  useDataTableQuery,
} from "@/components/tablewright/data-table/use-data-table"
import { getUsers } from "../_actions/get-users"
import { userColumns } from "./users-columns"

const DEFAULT_PAGE_SIZE = 10

export function UsersDataTable() {
  const { query: tableQuery } = useDataTableQuery()

  const { data, isPending } = useQuery({
    queryKey: ["test-ui-users", tableQuery],
    queryFn: () => getUsers(tableQuery),
    placeholderData: keepPreviousData,
  })

  const { table, filters } = useDataTable({
    data: data?.data ?? [],
    columns: userColumns,
    mode: "server",
    pageCount: data?.pageCount ?? 1,
    rowCount: data?.rowCount,
    shallow: true,
    getRowId: (user) => user.id,
  })

  if (isPending && !data) {
    return (
      <DataTableSkeleton
        columnCount={userColumns.length}
        rowCount={DEFAULT_PAGE_SIZE}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <DataTable table={table} filters={filters} label="Users">
        <DataTableToolbar
          table={table}
          filters={filters}
          searchColumn="name"
        >
          <DataTableViewOptions table={table} />
        </DataTableToolbar>
      </DataTable>
      <DataTablePagination table={table} />
    </div>
  )
}
