import { useState } from "react"
import {
  Avatar,
  SortableDataTable,
  ThemeButton,
  type DataColumn,
} from "@oncesaid/ui"
import { Badge, Inline, Stack, Text } from "../layout"

type ApiKeyRow = {
  id: string
  name: string
  key: string
  environment: "Production" | "Staging"
  region: string
  createdBy: string
  createdAt: string
  lastUsed: string
  status: "Active" | "Expiring" | "Revoked"
}

const rowsData: ApiKeyRow[] = [
  { id: "k1", name: "Production server", key: "ns_live_9f2c4a8bd1e647f0a3c5d92b7e41f8a0", environment: "Production", region: "us-east-1", createdBy: "Olivia Bennett", createdAt: "2h ago", lastUsed: "1m ago", status: "Active" },
  { id: "k2", name: "Payroll sync", key: "ns_live_41ab77c0d3e94f52b8a61c0d5e29f734", environment: "Production", region: "eu-west-1", createdBy: "Daniel Kim", createdAt: "Sep 21", lastUsed: "6m ago", status: "Active" },
  { id: "k3", name: "Data warehouse", key: "ns_live_c07e52a91b4d4e08a7f3c6d21b90e5a4", environment: "Production", region: "ap-northeast-1", createdBy: "Chloe Nguyen", createdAt: "Jul 7", lastUsed: "3h ago", status: "Expiring" },
  { id: "k4", name: "Staging", key: "ns_test_7d19b3f0a6c44e52d91a08c7f2b64e09", environment: "Staging", region: "us-west-2", createdBy: "Nathan Cole", createdAt: "Oct 24", lastUsed: "Yesterday", status: "Active" },
  { id: "k5", name: "Load testing", key: "ns_test_e5f081a2c94b47d08f3a51c6b29d70e5", environment: "Staging", region: "eu-central-1", createdBy: "Marcus Johnson", createdAt: "Aug 28", lastUsed: "Never", status: "Revoked" },
]

export default function Demo() {
  const [rows, setRows] = useState<ApiKeyRow[]>(rowsData)
  const [notice, setNotice] = useState("")

  const columns: DataColumn<ApiKeyRow>[] = [
    { key: "name", label: "Name", fixed: "start", width: "18%" },
    {
      key: "key",
      label: "Key",
      width: "24%",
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
    { key: "region", label: "Region" },
    {
      key: "createdBy",
      label: "Created by",
      sortable: false,
      width: "22%",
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
      key: "status",
      label: "Status",
      render: (value) => (
        <Badge
          tone={
            value === "Active"
              ? "success"
              : value === "Expiring"
                ? "warning"
                : "neutral"
          }
        >
          {String(value)}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "",
      sortable: false,
      align: "end",
      fixed: "end",
      render: (_value, row) => (
        <ThemeButton
          variant="ghost"
          size="sm"
          disabled={row.status === "Revoked"}
          onClick={() => {
            setRows((previous) =>
              previous.map((item) =>
                item.id === row.id ? { ...item, status: "Revoked" } : item,
              ),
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
