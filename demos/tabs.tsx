import { Tabs } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Tabs
      defaultValue="account"
      label="Settings"
      items={[
        {
          value: "account",
          label: "Account",
          content:
            "Update your name, email address and profile photo. Your team sees changes right away.",
        },
        {
          value: "password",
          label: "Password",
          content:
            "Choose a new password for hollis@example.com. You stay signed in on this device.",
        },
      ]}
    />
  )
}
