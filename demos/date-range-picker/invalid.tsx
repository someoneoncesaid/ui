import { DateRangePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <DateRangePicker
      label="Travel dates"
      description="A trip needs a check-in and a check-out date."
      startPlaceholder="Check in"
      endPlaceholder="Check out"
      required
      error="Choose both dates to continue."
    />
  )
}
