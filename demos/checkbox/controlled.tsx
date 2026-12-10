import { useState } from "react"
import { Checkbox, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

type CheckedState = boolean | "indeterminate"

export default function Demo() {
  const log = useLog()
  const [checked, setChecked] = useState<CheckedState>(false)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setChecked((value) => value !== true)}
        >
          Toggle
        </ThemeButton>
      </div>
      <Checkbox
        label="Email me about product updates"
        checked={checked}
        onCheckedChange={(next, details) => {
          setChecked(next)
          log(
            `${next === "indeterminate" ? "Mixed" : next ? "Checked" : "Unchecked"} (${details.reason})`
          )
        }}
      />
    </div>
  )
}
