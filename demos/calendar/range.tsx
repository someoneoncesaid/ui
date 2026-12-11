import { Calendar } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Calendar
      mode="range"
      months={2}
      monthFormat="short"
      defaultValue={["2026-10-12", "2026-10-16"]}
    />
  )
}
