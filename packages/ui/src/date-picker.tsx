"use client"

import type { ComponentProps, ReactNode } from "react"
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
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "@ui-sdk/react/date-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "./icons"

export type DatePickerProps = ComponentProps<typeof DatePickerPrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /** 占位文案 */
  placeholder?: string
}

export function DatePicker({
  label,
  description,
  error,
  placeholder,
  weekdayFormat = "narrow",
  children,
  ...props
}: DatePickerProps) {
  const control = (
    <DatePickerPrimitive {...props} weekdayFormat={weekdayFormat}>
      {children ?? (
        <>
          <div data-slot="row">
            <DatePickerInput aria-label={String(label ?? "Date")} placeholder={placeholder} />
            <DatePickerTrigger data-variant="ghost" aria-label="Choose date">
              <CalendarIcon />
            </DatePickerTrigger>
          </div>
          <DatePickerHint />
          <DatePickerContent>
            <div data-slot="row">
              <CalendarPrevious data-variant="ghost">
                <ChevronLeftIcon />
              </CalendarPrevious>
              <CalendarHeading />
              <CalendarNext data-variant="ghost">
                <ChevronRightIcon />
              </CalendarNext>
            </div>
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
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
}
