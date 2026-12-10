import { TimePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <TimePicker
      label="Start time"
      granularity="second"
      defaultValue="09:30:45"
    />
  )
}
