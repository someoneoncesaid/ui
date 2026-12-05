import { DemoFrame } from "./demo-frame"
import { RadioGroup } from "oncesaid-ui"

const speeds = [
  { value: "standard", label: "Standard", description: "5–7 business days" },
  { value: "express", label: "Express", description: "2–3 business days" },
  { value: "overnight", label: "Overnight", description: "Next business day" },
]

function Example() {
  return (
    <RadioGroup
      label="Shipping speed"
      defaultValue="standard"
      options={speeds}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="radio">
      <Example />
    </DemoFrame>
  )
}
