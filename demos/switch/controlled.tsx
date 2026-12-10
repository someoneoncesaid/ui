import { useState } from "react"
import { Switch, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [checked, setChecked] = useState(true)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setChecked((value) => !value)}
        >
          Toggle
        </ThemeButton>
      </div>
      <Switch
        label="Wi-Fi"
        checked={checked}
        onCheckedChange={(next, details) => {
          setChecked(next)
          log(`${next ? "On" : "Off"} (${details.reason})`)
        }}
      />
    </div>
  )
}
