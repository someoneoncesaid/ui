import { Calendar } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Calendar
      defaultValue="2026-12-07"
      defaultMonth="2026-12"
      fixedWeeks
      weekdayFormat="narrow"
      showToday
    />
  )
}
