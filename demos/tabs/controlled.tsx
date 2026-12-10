import { useState } from "react"
import { Tabs, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

const items = [
  {
    value: "inbox",
    label: "Inbox",
    content: "3 unread messages from Hollis Grant and Inès Moreau.",
  },
  {
    value: "drafts",
    label: "Drafts",
    content: "2 drafts, the last one edited yesterday at 4:12 PM.",
  },
  {
    value: "sent",
    label: "Sent",
    content: "12 messages sent this week, all delivered.",
  },
]

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState<string | null>("inbox")

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setValue("sent")}
        >
          Show sent mail
        </ThemeButton>
      </div>
      <Tabs
        label="Mail"
        items={items}
        value={value}
        onValueChange={(next, details) => {
          setValue(next)
          log(`value: ${next} (${details.reason})`)
        }}
      />
    </div>
  )
}
