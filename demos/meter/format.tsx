import { Meter } from "@oncesaid/ui"

const meters = [
  {
    label: "Storage",
    value: 120,
    max: 250,
    format: { style: "unit", unit: "gigabyte" },
  },
  {
    label: "Budget",
    value: 1840,
    max: 2500,
    format: {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    },
  },
  {
    label: "Seats",
    value: 18,
    max: 25,
    format: (seats: number) => `${seats} of 25 seats`,
  },
] satisfies {
  label: string
  value: number
  max?: number
  format?: Intl.NumberFormatOptions | ((value: number) => string)
}[]

export default function Demo() {
  return (
    <div data-slot="stack">
      {meters.map((meter) => (
        <Meter key={meter.label} {...meter} />
      ))}
    </div>
  )
}
