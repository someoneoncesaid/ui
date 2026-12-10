import { useState } from "react"
import {
  Avatar,
  SortableDataTable,
  ThemeButton,
  type DataColumn,
} from "@oncesaid/ui"
import { Inline, Stack, Text } from "../layout"
import { apiKeys, type ApiKeyRow } from "./_api-keys"

export default function Demo() {
  const [rows, setRows] = useState<ApiKeyRow[]>(apiKeys)
  const [notice, setNotice] = useState("")

  const columns: DataColumn<ApiKeyRow>[] = [
    { key: "name", label: "Name" },
    {
      key: "key",
      label: "Key",
      render: (value) => (
        <span style={{ fontFamily: "var(--mono)" }}>{String(value)}</span>
      ),
    },
    {
      key: "environment",
      label: "Environment",
      render: (value) =>
        value === "Staging" ? (
          <Text tone="muted">{String(value)}</Text>
        ) : (
          String(value)
        ),
    },
    {
      key: "createdBy",
      label: "Created by",
      sortable: false,
      render: (_value, row) => (
        <Inline>
          <Avatar alt={row.createdBy} style={{ flexShrink: 0 }} />
          <Stack gap="sm">
            <span>{row.createdBy}</span>
            <Text tone="muted" size="sm">
              {row.createdAt}
            </Text>
          </Stack>
        </Inline>
      ),
    },
    { key: "lastUsed", label: "Last used", sortable: false },
    {
      key: "actions",
      label: "",
      sortable: false,
      align: "end",
      render: (_value, row) => (
        <ThemeButton
          variant="ghost"
          size="sm"
          onClick={() => {
            setRows((previous) =>
              previous.filter((item) => item.id !== row.id),
            )
            setNotice(`已撤销密钥「${row.name}」`)
          }}
        >
          Revoke
        </ThemeButton>
      ),
    },
  ]

  return (
    <>
      <SortableDataTable<ApiKeyRow>
        caption="API keys"
        rows={rows}
        columns={columns}
        rowKey="id"
      />
      {notice ? <p role="status">{notice}</p> : null}
    </>
  )
}
