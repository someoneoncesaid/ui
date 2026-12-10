import { useState } from "react"
import { SegmentedControl, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

const ranges = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
]

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState<string | null>("week")

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setValue("month")}
        >
          Show month
        </ThemeButton>
      </div>
      <SegmentedControl
        aria-label="Range"
        value={value}
        onValueChange={(next, details) => {
          setValue(next)
          log(`value: ${next} (${details.reason})`)
        }}
        options={ranges}
      />
    </div>
  )
}
