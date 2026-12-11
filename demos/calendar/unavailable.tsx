import { Calendar } from "@oncesaid/ui"

const unavailable = [
  "2026-10-08",
  { from: "2026-10-20", to: "2026-10-23" },
  { weekday: [0, 6] },
]

export default function Demo() {
  return (
    <Calendar
      unavailable={unavailable}
      defaultValue="2026-10-16"
      defaultMonth="2026-10"
    />
  )
}
