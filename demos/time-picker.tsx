"use client"

import { DemoFrame } from "./demo-frame"
import { TimePicker } from "oncesaid-ui"

function Example() {
  return <TimePicker label="会议时间" defaultValue="09:30" />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="time-picker">
      <Example />
    </DemoFrame>
  )
}
