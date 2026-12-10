import { DatePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <DatePicker
      label="Delivery date"
      min="2026-10-05"
      max="2026-11-20"
      unavailable={[{ weekday: [0, 6] }]}
      defaultValue="2026-10-16"
      defaultMonth="2026-10"
      fixedWeeks
    />
  )
}
