import { DatePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <DatePicker
      label="Stay dates"
      mode="range"
      placeholder="Check in"
      endPlaceholder="Check out"
      today="2026-10-16"
      defaultMonth="2026-10"
      fixedWeeks
      presets={[
        { label: "Last 7 days", value: ["2026-10-10", "2026-10-16"] },
        { label: "Last 30 days", value: ["2026-09-17", "2026-10-16"] },
        { label: "This month", value: ["2026-10-01", "2026-10-31"] },
      ]}
    />
  )
}
