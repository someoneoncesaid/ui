import { useState } from "react"
import { Accordion, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

const items = [
  {
    value: "account",
    title: "Account",
    content: "Your name, email address and profile photo.",
  },
  {
    value: "security",
    title: "Security",
    content: "Your password, passkeys and two-factor authentication.",
  },
  {
    value: "sessions",
    title: "Sessions",
    content: "Devices signed in to your account in the last 30 days.",
  },
]

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState(["account"])

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setValue(["security"])}
        >
          Review security
        </ThemeButton>
      </div>
      <Accordion
        multiple
        value={value}
        onValueChange={(next) => {
          setValue(next)
          log(`Open: ${next.join(", ") || "none"}`)
        }}
        items={items}
      />
    </div>
  )
}
