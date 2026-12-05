import { DemoFrame } from "./demo-frame"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio"

const speeds = [
  { value: "standard", label: "Standard", description: "5–7 business days" },
  { value: "express", label: "Express", description: "2–3 business days" },
  { value: "overnight", label: "Overnight", description: "Next business day" },
]

function Example() {
  return (
    <Field>
      <FieldLabel>Shipping speed</FieldLabel>
      <RadioGroup defaultValue="standard">
        {speeds.map((speed) => (
          <label data-slot="label" key={speed.value}>
            <Radio value={speed.value}>
              <RadioIndicator keepMounted />
            </Radio>
            <span data-slot="radio-copy">
              <strong>{speed.label}</strong>
              <small>{speed.description}</small>
            </span>
          </label>
        ))}
      </RadioGroup>
    </Field>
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
