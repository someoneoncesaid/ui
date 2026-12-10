import { useState } from "react"
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  type CalendarValue,
} from "@oncesaid/ui"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

export default function Demo() {
  const [dates, setDates] = useState<string[]>([
    "2026-10-07",
    "2026-10-16",
    "2026-10-26",
  ])

  return (
    <Calendar
      mode="multiple"
      value={dates}
      onValueChange={(value) => setDates(value as string[])}
    >
      <div data-slot="row">
        <CalendarPrevious data-variant="ghost">
          <ChevronLeftIcon aria-hidden="true" />
        </CalendarPrevious>
        <CalendarHeading />
        <CalendarNext data-variant="ghost">
          <ChevronRightIcon aria-hidden="true" />
        </CalendarNext>
      </div>
      <CalendarGrid>
        <CalendarWeekdays>
          {(index) => <CalendarWeekday index={index} />}
        </CalendarWeekdays>
        <CalendarWeeks>
          {(cell) => <CalendarDay value={cell.date} />}
        </CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  )
}
