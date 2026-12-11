import { Calendar } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Calendar
      defaultValue="2026-10-16"
      defaultMonth="2026-10"
      min="2026-10-05"
      max="2026-11-20"
    />
  )
}
