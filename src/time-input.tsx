"use client"

import { DemoFrame } from "./demo-frame"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { TimeInput } from "@ui-sdk/react/time-input"

function Example() {
  return (
    <Field>
      <FieldLabel>Meeting time</FieldLabel>
      <TimeInput defaultValue="09:30" />
    </Field>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="time-input">
      <Example />
    </DemoFrame>
  )
}
