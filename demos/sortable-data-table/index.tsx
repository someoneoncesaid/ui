import { SortableDataTable, type DataColumn } from "@oncesaid/ui"
import { Badge } from "../layout"
import { projects, type Project } from "./_data"

const columns: DataColumn<Project>[] = [
  { key: "name", label: "Project" },
  { key: "owner", label: "Owner" },
  {
    key: "status",
    label: "Status",
    render: (value) => (
      <Badge
        tone={
          value === "Done" ? "success" : value === "Review" ? "warning" : "info"
        }
      >
        {String(value)}
      </Badge>
    ),
  },
  {
    key: "progress",
    label: "Progress",
    render: (value) => `${String(value)}%`,
  },
  { key: "due", label: "Due", sortable: false },
]

export default function Demo() {
  return (
    <SortableDataTable<Project>
      caption="Projects"
      rows={projects}
      columns={columns}
      rowKey="id"
      defaultSort={{ key: "progress", direction: "desc" }}
    />
  )
}
