import { RadioGroup } from "@oncesaid/ui"

const speeds = [
  { value: "standard", label: "Standard", description: "5–7 business days" },
  { value: "express", label: "Express", description: "2–3 business days" },
  { value: "overnight", label: "Overnight", description: "Next business day" },
]

export default function Demo() {
  return (
    <RadioGroup
      label="Shipping speed"
      defaultValue="standard"
      options={speeds}
    />
  )
}
