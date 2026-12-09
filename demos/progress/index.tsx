import { useState } from "react"
import { Button, Progress } from "@oncesaid/ui"
export default function Demo() {
  const [value, setValue] = useState<number | null>(60)
  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <Button
          variant="secondary"
          onClick={() => setValue(Math.max(0, (value ?? 0) - 20))}
        >
          Decrease
        </Button>
        <Button
          variant="secondary"
          onClick={() => setValue(Math.min(100, (value ?? 0) + 20))}
        >
          Increase
        </Button>
        <Button variant="secondary" onClick={() => setValue(null)}>
          Indeterminate
        </Button>
      </div>
      <Progress value={value} label="Exporting video" />
    </div>
  )
}
