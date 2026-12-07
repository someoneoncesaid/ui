"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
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
  children,
  ...props
}: DateRangePickerProps) {
  const [field, setField] = useState<HTMLElement | null>(null)

  const control = (
    <DatePickerPrimitive
      mode="range"
      months={2}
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
              <CalendarHeading />
              <CalendarPrevious data-variant="ghost">
                <ChevronLeftIcon />
              </CalendarPrevious>
              <CalendarNext data-variant="ghost">
                <ChevronRightIcon />
              </CalendarNext>
            </div>
            <div data-slot="row">
              {[0, 1].map((offset) => (
                <CalendarGrid key={offset} offset={offset}>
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
