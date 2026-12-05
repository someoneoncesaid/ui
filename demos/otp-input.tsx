"use client"

import { DemoFrame } from "./demo-frame"
import { OTPInput } from "oncesaid-ui"

function Example() {
  return <OTPInput label="Verification code" />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="otp-input">
      <Example />
    </DemoFrame>
  )
}
