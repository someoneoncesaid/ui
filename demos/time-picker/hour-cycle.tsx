import { TimePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <TimePicker
      label="Meeting time"
      description="Choose an hour from 1 to 12, then switch between AM and PM."
      defaultValue="14:30"
      hourCycle={12}
    />
  )
}
