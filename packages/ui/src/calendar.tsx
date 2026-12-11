"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
import {
  Calendar as CalendarPrimitive,
  CalendarDay as CalendarDayPrimitive,
  CalendarGrid as CalendarGridPrimitive,
  CalendarHeading as CalendarHeadingPrimitive,
  CalendarMonthSelect,
  CalendarNext as CalendarNextPrimitive,
  CalendarPrevious as CalendarPreviousPrimitive,
  CalendarWeekday as CalendarWeekdayPrimitive,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
  createCalendarController,
  type CalendarValue,
} from "@ui-sdk/react/calendar"
import { CalendarTitle, CalendarViewport } from "./calendar-viewport"
import { ChevronLeftIcon, ChevronRightIcon } from "./icons"

export type { CalendarValue }

export type CalendarProps = ComponentProps<typeof CalendarPrimitive> & {
  /** 默认组合中显示“今天”按钮，点击后选中今天并切到今天所在月份；自定义组合（传 `children`）时不生效 */
  showToday?: boolean
  /** “今天”按钮的文案 */
  todayLabel?: ReactNode
}

function localToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

export function Calendar({
  children,
  months,
  mode,
  today: todayProp,
  controller,
  disabled,
  readOnly,
  showToday,
  todayLabel = "今天",
  ...props
}: CalendarProps) {
  const [internalController] = useState(createCalendarController)
  const activeController = controller ?? internalController
  const count = Math.max(1, Math.floor(months ?? 1) || 1)
  const multi = count > 1
  const goToToday = () => {
    const today = todayProp ?? localToday()
    const value =
      mode === "range"
        ? [today, today]
        : mode === "multiple"
          ? [today]
          : today
    activeController.setValue(value as CalendarValue)
    activeController.setMonth(today.slice(0, 7))
  }
  return (
    <CalendarPrimitive
      {...props}
      mode={mode}
      months={months}
      today={todayProp}
      disabled={disabled}
      readOnly={readOnly}
      controller={activeController}
    >
      {children === undefined ? (
        <>
          <div data-slot="row">
            <CalendarPrevious />
            <CalendarHeading>
              {({ month, label }) =>
                multi ? (
                  <span data-slot="calendar-announcement">{label}</span>
                ) : (
                  <CalendarTitle month={month} label={label} />
                )
              }
            </CalendarHeading>
            {showToday ? (
              <button
                type="button"
                data-slot="calendar-today"
                data-variant="ghost"
                aria-disabled={disabled || readOnly || undefined}
                onClick={goToToday}
              >
                {todayLabel}
              </button>
            ) : null}
            <CalendarNext />
          </div>
          {multi ? (
            <div data-slot="row" data-date-range-months="">
              {Array.from({ length: count }, (_, offset) => (
                <CalendarMonthGrid
                  key={offset}
                  offset={offset}
                  title
                  disc={mode !== "multiple"}
                />
              ))}
            </div>
          ) : (
            <CalendarMonthGrid offset={0} disc={mode !== "multiple"} />
          )}
        </>
      ) : children}
    </CalendarPrimitive>
  )
}

export function CalendarGrid({
  children,
  ...props
}: ComponentProps<typeof CalendarGridPrimitive>) {
  return (
    <CalendarGridPrimitive {...props}>
      {children === undefined ? (
        <>
          <CalendarWeekdays>
            {(index) => <CalendarWeekday index={index} />}
          </CalendarWeekdays>
          <CalendarWeeks>
            {(cell) => <CalendarDay value={cell.date} />}
          </CalendarWeeks>
        </>
      ) : children}
    </CalendarGridPrimitive>
  )
}

export function CalendarDay({
  children = ({ label }) => (
    <span data-slot="calendar-number">{label.replace(/日$/, "")}</span>
  ),
  ...props
}: ComponentProps<typeof CalendarDayPrimitive>) {
  return <CalendarDayPrimitive {...props}>{children}</CalendarDayPrimitive>
}

export function CalendarWeekday({
  children = ({ label }) => label.replace(/^(?:星期|周)\s*/, ""),
  ...props
}: ComponentProps<typeof CalendarWeekdayPrimitive>) {
  return <CalendarWeekdayPrimitive {...props}>{children}</CalendarWeekdayPrimitive>
}

export function CalendarHeading({
  children,
  ...props
}: ComponentProps<typeof CalendarHeadingPrimitive>) {
  return (
    <CalendarHeadingPrimitive {...props}>
      {children ?? (({ month, label }) => <CalendarTitle month={month} label={label} />)}
    </CalendarHeadingPrimitive>
  )
}

export function CalendarPrevious({
  children,
  ...props
}: ComponentProps<typeof CalendarPreviousPrimitive>) {
  return (
    <CalendarPreviousPrimitive data-variant="ghost" {...props}>
      {children ?? <ChevronLeftIcon />}
    </CalendarPreviousPrimitive>
  )
}

export function CalendarNext({
  children,
  ...props
}: ComponentProps<typeof CalendarNextPrimitive>) {
  return (
    <CalendarNextPrimitive data-variant="ghost" {...props}>
      {children ?? <ChevronRightIcon />}
    </CalendarNextPrimitive>
  )
}

/**
 * One month's viewport-wrapped grid: weekday row, weeks of day numbers, and
 * optionally the month's own title above the grid (used when several months
 * show side by side). Shared by the default Calendar and DatePicker layouts;
 * not part of the package entry's public API.
 */
export function CalendarMonthGrid({
  offset = 0,
  title = false,
  disc = true,
}: {
  offset?: number
  title?: boolean
  disc?: boolean
}) {
  return (
    <CalendarViewport disc={disc}>
      <CalendarGrid offset={offset}>
        {({ month, label }) => (
          <>
            {title ? (
              <caption data-slot="date-range-month-title" aria-hidden="true">
                <CalendarTitle month={month} label={label} />
              </caption>
            ) : null}
            <CalendarWeekdays>
              {(index) => <CalendarWeekday index={index} />}
            </CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => <CalendarDay value={cell.date} />}
            </CalendarWeeks>
          </>
        )}
      </CalendarGrid>
    </CalendarViewport>
  )
}

export {
  CalendarMonthSelect,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
}
