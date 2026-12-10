import { useState } from "react"
import {
  SortableDataTable,
  ThemeButton,
  type DataColumn,
} from "@oncesaid/ui"
import { Badge, Inline } from "../layout"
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
      render: (_value, row) => {
        const name = row.name || "Untitled project"
        return (
          <Inline>
            <ThemeButton
              variant="ghost"
              size="sm"
              onClick={() => setNotice(`正在编辑「${name}」`)}
            >
              编辑
            </ThemeButton>
            <ThemeButton
              variant="ghost"
              size="sm"
              disabled={row.status === "Done"}
              onClick={() => {
                setRows((previous) =>
                  previous.map((item) =>
                    item.id === row.id
                      ? { ...item, status: "Done", progress: 100 }
                      : item,
                  ),
                )
                setNotice(`已将「${name}」标记为完成`)
              }}
            >
              完成
            </ThemeButton>
            <ThemeButton
              variant="ghost"
              size="sm"
              onClick={() => {
                setRows((previous) =>
                  previous.filter((item) => item.id !== row.id),
                )
                setNotice(`已删除「${name}」`)
              }}
            >
              删除
            </ThemeButton>
          </Inline>
        )
      },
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
