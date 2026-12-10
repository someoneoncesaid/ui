export type ApiKeyRow = {
  id: string
  name: string
  key: string
  environment: "Production" | "Staging"
  createdBy: string
  createdAt: string
  lastUsed: string
}

export const apiKeys: ApiKeyRow[] = [
  { id: "k1", name: "Production server", key: "ns_live_••••9f2c", environment: "Production", createdBy: "Olivia Bennett", createdAt: "2h ago", lastUsed: "1m ago" },
  { id: "k2", name: "Payroll sync", key: "ns_live_••••41ab", environment: "Production", createdBy: "Daniel Kim", createdAt: "Sep 21", lastUsed: "6m ago" },
  { id: "k3", name: "Data warehouse", key: "ns_live_••••c07e", environment: "Production", createdBy: "Chloe Nguyen", createdAt: "Jul 7", lastUsed: "3h ago" },
  { id: "k4", name: "Staging", key: "ns_test_••••7d19", environment: "Staging", createdBy: "Nathan Cole", createdAt: "Oct 24", lastUsed: "Yesterday" },
  { id: "k5", name: "Load testing", key: "ns_test_••••e5f0", environment: "Staging", createdBy: "Marcus Johnson", createdAt: "Aug 28", lastUsed: "Never" },
]
