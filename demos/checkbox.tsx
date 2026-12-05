import { DemoFrame } from "./demo-frame"
import { Checkbox } from "oncesaid-ui"

const options = [
  { label: "Accept terms and conditions", checked: false, disabled: false },
  {
    label: "Partial selection",
    checked: "indeterminate" as const,
    disabled: false,
  },
  { label: "Unavailable option", checked: false, disabled: true },
]

function Example() {
  return (
    <div data-slot="stack">
      {options.map((option) => (
        <Checkbox
          key={option.label}
          label={option.label}
          defaultChecked={option.checked}
          disabled={option.disabled}
        />
      ))}
    </div>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="checkbox">
      <Example />
    </DemoFrame>
  )
}
