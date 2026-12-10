"use client"

import { useSyncExternalStore } from "react"
import { DatePicker, type DatePickerProps } from "./date-picker"

const compactQuery = "(max-width: 640px)"

function subscribeToCompactLayout(listener: () => void) {
  const media = matchMedia(compactQuery)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}

export type DateRangePickerProps = Omit<DatePickerProps, "placeholder"> & {
  /** 开始占位文案 */
  startPlaceholder?: string
}

export function DateRangePicker({
  startPlaceholder = "Start date",
  endPlaceholder = "End date",
  months,
  children,
  ...props
}: DateRangePickerProps) {
  const compact = useSyncExternalStore(
    subscribeToCompactLayout,
    () => matchMedia(compactQuery).matches,
    () => false
  )
  return (
    <DatePicker
      mode="range"
      months={months ?? (children || !compact ? 2 : 1)}
      fixedWeeks
      {...props}
      placeholder={startPlaceholder}
      endPlaceholder={endPlaceholder}
    >
      {children}
    </DatePicker>
  )
}

export {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
} from "./date-picker"
