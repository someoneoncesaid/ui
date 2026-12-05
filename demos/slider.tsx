"use client"

import { DemoFrame } from "./demo-frame"
import { Slider } from "oncesaid-ui"

function Example() {
  return <Slider label="Volume" defaultValue={75} showValue />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="slider">
      <Example />
    </DemoFrame>
  )
}
