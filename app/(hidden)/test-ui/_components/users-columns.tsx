"use client"

import { IconDotsVertical } from "@tabler/icons-react"

import { DataTableColumnHeader } from "@/components/tablewright/data-table/data-table-column-header"
import { selectColumn } from "@/components/tablewright/data-table/data-table-select-column"
import type { DataTableColumnDef } from "@/components/tablewright/data-table/use-data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  USER_ROLE_OPTIONS,
  USER_STATUS_OPTIONS,
  type User,
} from "../_mock/users"

const statusVariantMap: Record<
  User["status"],
  "default" | "secondary" | "outline"
> = {
  active: "default",
  pending: "outline",
  inactive: "secondary",
}

const day = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
})

export const userColumns: DataTableColumnDef<User>[] = [
  selectColumn<User>(),
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    meta: { kind: "text", label: "Name" },
  },
  {
    accessorKey: "email",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
    meta: { kind: "text", label: "Email" },
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue<User["status"]>("status")
      return (
        <Badge variant={statusVariantMap[status]}>
          <span className="capitalize">{status}</span>
        </Badge>
      )
    },
    meta: {
      kind: "enum",
      label: "Status",
      options: USER_STATUS_OPTIONS,
    },
  },
  {
    accessorKey: "role",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Role" />
    ),
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground capitalize">
        {row.getValue<string>("role")}
      </span>
    ),
    meta: {
      kind: "enum",
      label: "Role",
      options: USER_ROLE_OPTIONS,
    },
  },
  {
    accessorKey: "age",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Age" align="end" />
    ),
    cell: ({ row }) => (
      <div className="text-right tabular-nums">{row.original.age}</div>
    ),
    meta: { kind: "number", label: "Age" },
  },
  {
    id: "createdAt",
    accessorFn: (row) => new Date(`${row.createdAt}T00:00:00.000Z`),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => {
      const value = row.getValue<Date>("createdAt")
      return (
        <time
          dateTime={value.toISOString()}
          className="text-foreground/70 tabular-nums"
        >
          {day.format(value)}
        </time>
      )
    },
    meta: { kind: "date", label: "Created" },
  },
  {
    id: "actions",
    enableHiding: false,
    enableSorting: false,
    cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="Row actions"
            >
              <IconDotsVertical className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuItem>View</DropdownMenuItem>
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]
