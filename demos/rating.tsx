"use client"

import { DemoFrame } from "./demo-frame"
import { Rating } from "oncesaid-ui"

function Example() {
  return (
    <Rating
      label="Rate your experience"
      aria-label="Rate your experience"
      defaultValue={3}
      showValue
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="rating">
      <Example />
    </DemoFrame>
  )
}
