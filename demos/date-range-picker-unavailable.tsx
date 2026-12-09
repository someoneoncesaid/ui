import { DateRangePicker } from "@oncesaid/ui"

export default function Demo() {
  return (
    <DateRangePicker
      label="Booking dates"
      description="2026 年 12 月 4 日前、周末及 12 月 16–18 日不可预约。请选择一段连续可用的日期。"
      startPlaceholder="Check in"
      endPlaceholder="Check out"
      defaultValue={["2026-12-07", "2026-12-09"]}
      min="2026-12-04"
      unavailable={[
        { weekday: [0, 6] },
        { from: "2026-12-16", to: "2026-12-18" },
      ]}
    />
  )
}
