"use client"

import { DemoFrame } from "./demo-frame"
import { DatePicker } from "oncesaid-ui"

function Example() {
  return <DatePicker label="Start date" defaultValue="2026-12-04" fixedWeeks />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="date-picker">
      <Example />
    </DemoFrame>
  )
}
