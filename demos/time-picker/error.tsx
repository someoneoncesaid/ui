import { TimePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <TimePicker
      label="Meeting time"
      defaultValue="09:30"
      error="Choose a time between 9:00 and 17:00."
    />
  )
}
