import { Progress } from "@oncesaid/ui"

const bars = [
  {
    label: "Download",
    value: 120,
    max: 250,
    format: { style: "unit", unit: "gigabyte" },
  },
  {
    label: "Video render",
    value: 87.25,
    format: { style: "percent", maximumFractionDigits: 1 },
  },
  {
    label: "Backup",
    value: 45,
    max: 60,
    format: (minutes: number) => `${60 - minutes} min left`,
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
      {bars.map((bar) => (
        <Progress key={bar.label} {...bar} />
      ))}
    </div>
  )
}
