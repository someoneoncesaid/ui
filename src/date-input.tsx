"use client"

import { DemoFrame } from "./demo-frame"
import { DateInput } from "@ui-sdk/react/date-input"
import { Field, FieldLabel } from "@ui-sdk/react/field"

function Example() {
  return (
    <Field>
      <FieldLabel>Start date</FieldLabel>
      <DateInput />
    </Field>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="date-input">
      <Example />
    </DemoFrame>
  )
}
