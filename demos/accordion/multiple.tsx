import { Accordion } from "@oncesaid/ui"

const items = [
  {
    value: "notifications",
    title: "Notification settings",
    content: "Choose what we email you about, and how often.",
  },
  {
    value: "privacy",
    title: "Privacy and security",
    content: "Turn on two-factor authentication and review signed-in devices.",
  },
  {
    value: "billing",
    title: "Billing and subscription",
    content: "Update your payment method and download past invoices.",
  },
]

export default function Demo() {
  return (
    <Accordion multiple defaultValue={["notifications"]} items={items} />
  )
}
