import { Tabs } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Tabs
      defaultValue="general"
      orientation="vertical"
      label="Preferences"
      items={[
        {
          value: "general",
          label: "General",
          content: "Choose your language, time zone and the page you start on.",
        },
        {
          value: "security",
          label: "Security",
          content: "Manage passkeys, signed-in sessions and recovery codes.",
        },
        {
          value: "integrations",
          label: "Integrations",
          content: "Connect your calendar and chat apps to get reminders.",
        },
      ]}
    />
  )
}
