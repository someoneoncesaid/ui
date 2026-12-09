import { DateRangePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <DateRangePicker
      label="Travel dates"
      defaultValue={["2026-12-12", "2026-12-18"]}
    />
  )
}
