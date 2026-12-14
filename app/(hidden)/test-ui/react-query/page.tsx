import type { Metadata } from "next"
import { Suspense } from "react"
import { IconRefresh } from "@tabler/icons-react"

import { PatternHeader } from "../_components/pattern-header"
import { CodeBlock } from "../_components/code-block"
import { UsersDataTable } from "../_components/users-data-table"
import { readSourceFile } from "../_lib/read-source.server"

export const metadata: Metadata = {
  title: "React Query | Template Playground",
}

const COMPONENT_SOURCE_PATH =
  "app/(hidden)/test-ui/_components/users-data-table.tsx"
const ACTION_SOURCE_PATH = "app/(hidden)/test-ui/_actions/get-users.ts"

export default async function ReactQueryPatternPage() {
  const [componentSource, actionSource] = await Promise.all([
    readSourceFile(COMPONENT_SOURCE_PATH),
    readSourceFile(ACTION_SOURCE_PATH),
  ])

  return (
    <div>
      <PatternHeader
        avoidWhen={["Data only the initial page render needs"]}
        badge="use client + React Query + Tablewright + nuqs"
        description="Server Action getUsers takes Tablewright's TableQuery. useDataTableQuery reads page/sort/filters from the URL; React Query uses that as the queryKey and queryFn input. useDataTable runs in server mode with shallow URL writes so the client owns the refetch."
        icon={<IconRefresh className="size-5" />}
        title="React Query + Tablewright"
        useWhen={[
          "Client needs refetch, pagination, or cache (search, sort, live filter)",
          "Table/list state that should survive refresh or be shareable as a link",
        ]}
      />
      <Suspense fallback={<p>Loading users…</p>}>
        <UsersDataTable />
      </Suspense>
      <div className="mt-6 flex flex-col gap-4">
        <CodeBlock code={actionSource} filePath={ACTION_SOURCE_PATH} />
        <CodeBlock code={componentSource} filePath={COMPONENT_SOURCE_PATH} />
      </div>
    </div>
  )
}
