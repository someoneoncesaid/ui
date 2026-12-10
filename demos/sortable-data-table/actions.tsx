import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  SortableDataTable,
  type DataColumn,
} from "@oncesaid/ui"
import { Badge } from "../layout"
import { projects, type Project } from "./_data"

export default function Demo() {
  const [rows, setRows] = useState<Project[]>(projects)
  const [notice, setNotice] = useState("")

  const columns: DataColumn<Project>[] = [
    { key: "name", label: "Project" },
    { key: "owner", label: "Owner" },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <Badge
          tone={
            value === "Done"
              ? "success"
              : value === "Review"
                ? "warning"
                : "info"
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
    {
      key: "actions",
      label: "操作",
      sortable: false,
      align: "end",
      render: (_value, row) => (
        <Menu
          onAction={(value) => {
            const name = row.name || "Untitled project"
            if (value === "edit") {
              setNotice(`正在编辑「${name}」`)
            } else if (value === "complete") {
              setRows((previous) =>
                previous.map((item) =>
                  item.id === row.id
                    ? { ...item, status: "Done", progress: 100 }
                    : item,
                ),
              )
              setNotice(`已将「${name}」标记为完成`)
            } else if (value === "delete") {
              setRows((previous) =>
                previous.filter((item) => item.id !== row.id),
              )
              setNotice(`已删除「${name}」`)
            }
          }}
        >
          <MenuTrigger aria-label={`${row.name || "Untitled project"}的操作`}>
            <MoreHorizontal aria-hidden="true" />
          </MenuTrigger>
          <MenuContent>
            <MenuItem value="edit">编辑项目</MenuItem>
            <MenuItem value="complete" disabled={row.status === "Done"}>
              标记为完成
            </MenuItem>
            <MenuSeparator />
            <MenuItem value="delete">删除项目</MenuItem>
          </MenuContent>
        </Menu>
      ),
    },
  ]

  return (
    <>
      <SortableDataTable<Project>
        caption="Projects"
        rows={rows}
        columns={columns}
        rowKey="id"
      />
      {notice ? <p role="status">{notice}</p> : null}
    </>
  )
}
