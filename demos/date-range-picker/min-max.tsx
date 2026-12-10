import { DateRangePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <DateRangePicker
      label="Booking dates"
      description="Choose a check-in and check-out between December 4 and December 24."
      startPlaceholder="Check in"
      endPlaceholder="Check out"
      min="2026-12-04"
      max="2026-12-24"
      defaultValue={["2026-12-07", "2026-12-09"]}
    />
  )
}
