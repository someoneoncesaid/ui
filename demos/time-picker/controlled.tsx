import { useState } from "react"
import { TimePicker, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState<string | null>("09:30")

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setValue("14:00")}
        >
          Set 14:00
        </ThemeButton>
      </div>
      <TimePicker
        label="Meeting time"
        value={value}
        onValueChange={(next) => {
          setValue(next)
          log(`Time ${next ?? "empty"}`)
        }}
      />
    </div>
  )
}
