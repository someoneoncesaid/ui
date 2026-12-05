import { DemoFrame } from "./demo-frame"
import { PasswordInput } from "oncesaid-ui"

function Example() {
  return (
    <PasswordInput
      label="Password"
      description="Use at least 8 characters."
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="password-input">
      <Example />
    </DemoFrame>
  )
}
