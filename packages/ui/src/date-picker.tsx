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
import { useEffect, useRef, useState } from "react"
import { CalendarTitle, CalendarViewport } from "./calendar-viewport"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./icons"

type DatePreset = {
  label: ReactNode
  value: ComponentProps<typeof DatePickerPreset>["value"]
}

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
  /** 范围选择的结束占位文案 */
  endPlaceholder?: string
  /** 显示清空按钮 */
  clearable?: boolean
  /** 快捷日期 */
  presets?: readonly DatePreset[]
  /** 开始日期输入框的属性 */
  inputProps?: Omit<ComponentProps<typeof DatePickerInput>, "end">
  /** 结束日期输入框的属性 */
  endInputProps?: Omit<ComponentProps<typeof DatePickerInput>, "end">
  /** 日历浮层的属性 */
  contentProps?: Omit<ComponentProps<typeof DatePickerContent>, "children">
}

export function DatePicker({
  label,
  description,
  error,
  placeholder,
  endPlaceholder,
  clearable,
  presets,
  inputProps,
  endInputProps,
  contentProps,
  mode = "single",
  months = 1,
  weekdayFormat = "narrow",
  children,
  open,
  defaultOpen,
  onOpenChange,
  closeOnSelect,
  ...props
}: DatePickerProps) {
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const range = mode === "range"
  const delaySingleClose = !range && children == null && open === undefined
  // Uncontrolled pickers hold the popup open for 300ms after a pick so the
  // selection disc finishes gliding before the close, as Arc does. Controlled
  // pickers keep the caller's own open handling untouched.
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false)
  const closeTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(closeTimer.current), [])
  const handleOpenChange: NonNullable<DatePickerProps["onOpenChange"]> = (
    next,
    details
  ) => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = undefined
    onOpenChange?.(next, details)
    if (details.canceled) return
    const delayClose =
      !next &&
      closeOnSelect !== false &&
      (details.reason === "item-press" || details.reason === "preset-press") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    if (delayClose) {
      closeTimer.current = window.setTimeout(() => {
        closeTimer.current = undefined
        setInternalOpen(false)
      }, 300)
      return
    }
    setInternalOpen(next)
  }
  const grids = Array.from({ length: Math.max(1, months) }, (_, offset) => (
    <CalendarViewport key={offset}>
      <CalendarGrid offset={offset}>
        {({ month, label }) => (
          <>
            {months > 1 ? (
              <caption data-slot="date-range-month-title" aria-hidden="true">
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
  ))
  const control = (
    <DatePickerPrimitive
      {...props}
      mode={mode}
      months={months}
      weekdayFormat={weekdayFormat}
      closeOnSelect={closeOnSelect}
      {...(delaySingleClose
        ? { open: internalOpen, onOpenChange: handleOpenChange }
        : { open, defaultOpen, onOpenChange })}
    >
      {children ?? (
        <>
          <div data-slot="row" ref={range ? setAnchor : undefined}>
            <DatePickerInput
              aria-label={
                range ? "Start date" : typeof label === "string" ? label : "Date"
              }
              placeholder={placeholder}
              {...inputProps}
            />
            {range ? (
              <>
                <span data-slot="hint" aria-hidden="true">
                  –
                </span>
                <DatePickerInput
                  end
                  aria-label="End date"
                  placeholder={endPlaceholder}
                  {...endInputProps}
                />
              </>
            ) : null}
            {clearable ? (
              <DatePickerClear
                data-variant="ghost"
                aria-label={range ? "Clear date range" : "Clear date"}
              >
                <CloseIcon />
              </DatePickerClear>
            ) : null}
            <DatePickerTrigger
              data-variant="ghost"
              aria-label={range ? "Choose date range" : "Choose date"}
            >
              <CalendarIcon />
            </DatePickerTrigger>
          </div>
          <DatePickerHint />
          <DatePickerContent
            anchor={range ? anchor : undefined}
            align={range ? "start" : undefined}
            data-date-range={range ? "" : undefined}
            {...contentProps}
          >
            <div data-slot="row">
              {!range ? (
                <CalendarPrevious data-variant="ghost">
                  <ChevronLeftIcon />
                </CalendarPrevious>
              ) : null}
              <CalendarHeading>
                {({ month, label }) =>
                  months > 1 ? (
                    <span data-slot="calendar-announcement">{label}</span>
                  ) : (
                    <CalendarTitle month={month} label={label} />
                  )
                }
              </CalendarHeading>
              {range ? (
                <CalendarPrevious data-variant="ghost">
                  <ChevronLeftIcon />
                </CalendarPrevious>
              ) : null}
              <CalendarNext data-variant="ghost">
                <ChevronRightIcon />
              </CalendarNext>
            </div>
            {range || months > 1 ? (
              <div data-slot="row" data-date-range-months="">
                {grids}
              </div>
            ) : (
              grids
            )}
            {presets?.length ? (
              <div data-slot="row">
                {presets.map(({ value, label }) => (
                  <DatePickerPreset
                    key={JSON.stringify(value)}
                    value={value}
                    data-variant="ghost"
                  >
                    {label}
                  </DatePickerPreset>
                ))}
              </div>
            ) : null}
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
