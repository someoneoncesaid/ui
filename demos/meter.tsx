import { DemoFrame } from "./demo-frame"
import { Meter } from "oncesaid-ui"

export function Example() {
  return <Meter label="Storage used" value={68} />
}

export default function Demo() {
  return (
    <DemoFrame name="meter">
      <Example />
    </DemoFrame>
  )
}
