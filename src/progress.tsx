"use client"

import { useState } from "react"
import { CheckIcon } from "lucide-react"
import { Button } from "@ui-sdk/react/button"
import { DemoFrame } from "./demo-frame"
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/react/progress"

function Example() {
  const [value, setValue] = useState<number | null>(60)
  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <Button onClick={() => setValue(Math.max(0, (value ?? 0) - 20))}>
          Decrease
        </Button>
        <Button onClick={() => setValue(Math.min(100, (value ?? 0) + 20))}>
          Increase
        </Button>
        <Button onClick={() => setValue(null)}>Indeterminate</Button>
      </div>
      <Progress value={value}>
        <ProgressLabel>Exporting video</ProgressLabel>
        <ProgressValue>
          {(state) => (
            <>
              {state.status === "complete" && (
                <CheckIcon data-slot="progress-done" aria-hidden="true" />
              )}
              <span data-slot="progress-count">{state.text}</span>
            </>
          )}
        </ProgressValue>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </div>
  )
}

function Demo() {
  return (
    <DemoFrame name="progress">
      <Example />
    </DemoFrame>
  )
}

export { Example, Demo as default }
