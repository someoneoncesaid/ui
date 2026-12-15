import { DatePicker } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <DatePicker
      label="Appointment"
      granularity="second"
      defaultValue="2026-12-15T14:30:45"
      defaultMonth="2026-12"
      min="2026-12-10"
      max="2026-12-24"
      fixedWeeks
      clearable
      presets={[
        { label: "Morning", value: "2026-12-15T09:00:00" },
        { label: "Afternoon", value: "2026-12-15T14:30:00" },
      ]}
      onValueChange={(next) => log(`Value ${JSON.stringify(next)}`)}
    />
  )
}
