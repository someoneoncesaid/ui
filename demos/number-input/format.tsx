import { NumberInput } from "@oncesaid/ui"

const fields = [
  {
    label: "Price",
    defaultValue: 19.99,
    step: 0.01,
    format: { style: "currency", currency: "USD" },
  },
  {
    label: "Discount",
    defaultValue: 0.15,
    step: 0.01,
    format: { style: "percent" },
  },
  {
    label: "Weight",
    defaultValue: 2.5,
    step: 0.1,
    format: { style: "unit", unit: "kilogram" },
  },
] satisfies {
  label: string
  defaultValue: number
  step: number
  format: Intl.NumberFormatOptions
}[]

export default function Demo() {
  return (
    <div data-slot="stack">
      {fields.map(({ label, ...options }) => (
        <NumberInput key={label} label={label} min={0} {...options} />
      ))}
    </div>
  )
}
