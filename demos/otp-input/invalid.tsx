import { useState } from "react"
import {
  Field,
  FieldError,
  FieldLabel,
  OTPInput,
} from "@oncesaid/ui"

export default function Demo() {
  const [invalid, setInvalid] = useState(true)

  return (
    <Field invalid={invalid}>
      <FieldLabel>Verification code</FieldLabel>
      <OTPInput
        defaultValue="482913"
        onValueChange={() => setInvalid(false)}
      />
      <FieldError>That code has expired. Request a new one.</FieldError>
    </Field>
  )
}
