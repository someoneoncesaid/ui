"use client"

import { DemoFrame } from "./demo-frame"
import { NumberInput } from "oncesaid-ui"
import { useLog } from "./log"

function Example() {
  const log = useLog()

  return (
    <NumberInput
      label="Quantity"
      defaultValue={1}
      min={1}
      onValueCommit={(value) => log(`Quantity ${value ?? "empty"}`)}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="number-input">
      <Example />
    </DemoFrame>
  )
}
