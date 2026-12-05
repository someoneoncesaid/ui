"use client"

import { useEffect, useState } from "react"
import { CalendarViewport, CalendarTitle } from "./calendar-viewport"
import { DemoFrame } from "./demo-frame"
import {
  Calendar,
  type CalendarValue,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "oncesaid-ui"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

function Example() {
  const [value, setValue] = useState<CalendarValue>("2026-12-07")
  const [month, setMonth] = useState("2026-12")
  const [today, setToday] = useState("")
  useEffect(() => {
    const date = new Date()
    setToday(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    )
  }, [])
  return (
    <Calendar
      value={value}
      onValueChange={setValue}
      month={month}
      onMonthChange={setMonth}
      fixedWeeks
      weekdayFormat="narrow"
    >
      <div data-slot="row">
        <CalendarHeading>
          {({ month, label }) => <CalendarTitle month={month} label={label} />}
        </CalendarHeading>
        <button
          type="button"
          data-slot="calendar-today"
          data-variant="ghost"
          aria-disabled={
            !today ||
            (value === today && month === today.slice(0, 7)) ||
            undefined
          }
          onClick={() => {
            if (today) {
              setValue(today)
              setMonth(today.slice(0, 7))
            }
          }}
        >
          今天
        </button>
        <CalendarPrevious data-variant="ghost">
          <ChevronLeftIcon aria-hidden="true" />
        </CalendarPrevious>
        <CalendarNext data-variant="ghost">
          <ChevronRightIcon aria-hidden="true" />
        </CalendarNext>
      </div>
      <CalendarViewport>
        <CalendarGrid>
          <CalendarWeekdays>
            {(index) => <CalendarWeekday index={index} />}
          </CalendarWeekdays>
          <CalendarWeeks>
            {(cell) => (
              <CalendarDay value={cell.date}>
                <span data-slot="calendar-number">
                  {Number(cell.date.slice(-2))}
                </span>
              </CalendarDay>
            )}
          </CalendarWeeks>
        </CalendarGrid>
      </CalendarViewport>
    </Calendar>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="calendar">
      <Example />
    </DemoFrame>
  )
}
