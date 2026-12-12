import { RadioGroup } from "@oncesaid/ui"

const densities = [
  { value: "default", label: "Default" },
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
]

export default function Demo() {
  return (
    <RadioGroup
      defaultValue="compact"
      data-variant="borderless"
      options={densities}
    />
  )
}
