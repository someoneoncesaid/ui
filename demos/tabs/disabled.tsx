import { Tabs } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Tabs
      defaultValue="overview"
      label="Dashboard"
      items={[
        {
          value: "overview",
          label: "Overview",
          content: "Revenue, visitors and sign-ups for the last 30 days.",
        },
        {
          value: "analytics",
          label: "Analytics",
          content: "Where your visitors come from and the pages they read most.",
        },
        {
          value: "reports",
          label: "Reports",
          disabled: true,
          content: "Monthly reports are available on the Pro plan.",
        },
      ]}
    />
  )
}
