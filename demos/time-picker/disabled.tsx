import { TimePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <TimePicker
      label="Meeting time"
      description="The organizer sets the time for everyone."
      defaultValue="09:30"
      disabled
    />
  )
}
