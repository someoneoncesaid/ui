"use client"

import { useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react"
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker as DatePickerPrimitive,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
} from "@ui-sdk/react/date-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "./icons"
import { CalendarTitle, CalendarViewport } from "./calendar-viewport"

const compactQuery = "(max-width: 640px)"

function subscribeToCompactLayout(listener: () => void) {
  const media = matchMedia(compactQuery)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}

export type DateRangePickerProps = ComponentProps<
  typeof DatePickerPrimitive
> & {
  /** 子节点 */
  children?: ReactNode
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /** 开始占位文案 */
  startPlaceholder?: string
  /** 结束占位文案 */
  endPlaceholder?: string
}

export function DateRangePicker({
  label,
  description,
  error,
  startPlaceholder = "Start date",
  endPlaceholder = "End date",
  weekdayFormat = "narrow",
  months,
  children,
  ...props
}: DateRangePickerProps) {
  const [field, setField] = useState<HTMLElement | null>(null)

  const compact = useSyncExternalStore(
    subscribeToCompactLayout,
    () => matchMedia(compactQuery).matches,
    () => false
  )
  const visibleMonths = months ?? (children || !compact ? 2 : 1)

  const control = (
    <DatePickerPrimitive
      mode="range"
      months={visibleMonths}
      fixedWeeks
      {...props}
      weekdayFormat={weekdayFormat}
    >
      {children ?? (
        <>
          <div data-slot="row" ref={setField}>
            <DatePickerInput
              aria-label="Start date"
              placeholder={startPlaceholder}
            />
            <span data-slot="hint">–</span>
            <DatePickerInput
              end
              aria-label="End date"
              placeholder={endPlaceholder}
            />
            <DatePickerTrigger
              data-variant="ghost"
              aria-label="Choose date range"
            >
              <CalendarIcon />
            </DatePickerTrigger>
          </div>
          <DatePickerHint />
          <DatePickerContent anchor={field} align="start" data-date-range="">
            <div data-slot="row">
              <CalendarHeading>
                {({ month, label }) =>
                  visibleMonths > 1 ? (
                    <span data-slot="calendar-announcement">{label}</span>
                  ) : (
                    <CalendarTitle month={month} label={label} />
                  )
                }
              </CalendarHeading>
              <CalendarPrevious data-variant="ghost">
                <ChevronLeftIcon />
              </CalendarPrevious>
              <CalendarNext data-variant="ghost">
                <ChevronRightIcon />
              </CalendarNext>
            </div>
            <div data-slot="row" data-date-range-months="">
              {Array.from({ length: visibleMonths }, (_, offset) => (
                <CalendarViewport key={offset}>
                  <CalendarGrid offset={offset}>
                    {({ month, label }) => (
                      <>
                        {visibleMonths > 1 ? (
                          <caption
                            data-slot="date-range-month-title"
                            aria-hidden="true"
                          >
                            <CalendarTitle month={month} label={label} />
                          </caption>
                        ) : null}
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
                      </>
                    )}
                  </CalendarGrid>
                </CalendarViewport>
              ))}
            </div>
          </DatePickerContent>
        </>
      )}
    </DatePickerPrimitive>
  )

  if (!label && !description && !error) return control

  return (
    <Field>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {control}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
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
}
