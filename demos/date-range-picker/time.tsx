import { DateRangePicker } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <DateRangePicker
      label="Production window"
      granularity="minute"
      startPlaceholder="Start"
      endPlaceholder="End"
      defaultValue={["2026-12-15T09:00", "2026-12-15T17:30"]}
      defaultMonth="2026-12"
      fixedWeeks
      onValueChange={(next) => log(`Range ${JSON.stringify(next)}`)}
    />
  )
}
