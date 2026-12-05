"use client"

import { DemoFrame } from "./demo-frame"
import { DateRangePicker } from "oncesaid-ui"

function Example() {
  return (
    <DateRangePicker
      label="Travel dates"
      defaultValue={["2026-12-12", "2026-12-18"]}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="date-range-picker">
      <Example />
    </DemoFrame>
  )
}
