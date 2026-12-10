import { useState } from "react"
import { DateRangePicker, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState<[string, string] | null>([
    "2026-12-12",
    "2026-12-18",
  ])

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setValue(["2026-12-20", "2026-12-24"])}
        >
          Next week
        </ThemeButton>
      </div>
      <DateRangePicker
        label="Travel dates"
        value={value}
        onValueChange={(next) => {
          setValue(next as [string, string] | null)
          log(`Range ${JSON.stringify(next)}`)
        }}
      />
    </div>
  )
}
