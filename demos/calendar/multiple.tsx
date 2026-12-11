import { Calendar } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Calendar
      mode="multiple"
      defaultValue={["2026-10-07", "2026-10-16", "2026-10-26"]}
    />
  )
}
