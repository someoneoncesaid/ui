import { useState } from "react"
import { SortableDataTable, type DataColumn } from "@oncesaid/ui"
import { projects, type Project } from "./_data"

const columns: DataColumn<Project>[] = [
  { key: "name", label: "Project" },
  { key: "owner", label: "Owner" },
  { key: "progress", label: "Progress", render: (value) => `${String(value)}%` },
  { key: "due", label: "Due", sortable: false },
]

export default function Demo() {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(["p1"])
  return (
    <SortableDataTable<Project>
      caption="Projects"
      rows={projects}
      columns={columns}
      rowKey="id"
      selectable
      selectedKeys={selectedKeys}
      onSelectionChange={setSelectedKeys}
      disabledKeys={["p3"]}
      itemName={{ one: "project", other: "projects" }}
    />
  )
}
