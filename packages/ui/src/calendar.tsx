"use client"

import type { ComponentProps } from "react"
import {
  Calendar as CalendarPrimitive,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
  type CalendarValue,
} from "@ui-sdk/react/calendar"

export type { CalendarValue }

export type CalendarProps = ComponentProps<typeof CalendarPrimitive>

/** Forwards its props to the ui-sdk Calendar so the existing styles stay untouched. */
export function Calendar(props: CalendarProps) {
  return <CalendarPrimitive {...props} />
}

export {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
}
