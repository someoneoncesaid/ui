import { SortableDataTable, type DataColumn } from "@oncesaid/ui"
import type { Project } from "./_data"

const columns: DataColumn<Project>[] = [
  { key: "name", label: "Project" },
  { key: "owner", label: "Owner" },
  { key: "progress", label: "Progress" },
]

export default function Demo() {
  return (
    <SortableDataTable<Project>
      caption="Projects"
      rows={[]}
      columns={columns}
      rowKey="id"
      emptyMessage="No projects yet"
    />
  )
}
