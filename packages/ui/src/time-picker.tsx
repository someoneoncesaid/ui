"use client"

import { useId, useState, type ReactNode } from "react"
import { TimeInput } from "@ui-sdk/react/time-input"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { ClockIcon } from "./icons"

export type TimePickerProps = {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /** 当前值 */
  value?: string | null
  /** 默认值 */
  defaultValue?: string | null
  /** 值变更回调 */
  onValueChange?: (value: string | null) => void
  /** 小时制（12 或 24 小时） */
  hourCycle?: 12 | 24
  /** 选择到分钟或秒 */
  granularity?: "minute" | "second"
  /** 是否禁用 */
  disabled?: boolean
}

const twoDigits = (value: number) => String(value).padStart(2, "0")
const hours24 = Array.from({ length: 24 }, (_, hour) => twoDigits(hour))
const hours12 = Array.from({ length: 12 }, (_, index) => twoDigits(index + 1))
const minutesAndSeconds = Array.from({ length: 60 }, (_, value) => twoDigits(value))

function TimeColumn({
  label,
  value,
  options,
  onChange
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <div data-slot="time-picker-column">
      <span data-slot="hint">{label}</span>
      <Listbox
        aria-label={label}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next)
        }}
      >
        {options.map((option) => (
          <ListboxItem key={option} value={option}>
            {option}
          </ListboxItem>
        ))}
      </Listbox>
    </div>
  )
}

export function TimePicker({
  label,
  description,
  error,
  value,
  defaultValue = "09:30",
  onValueChange,
  hourCycle = 24,
  granularity = "minute",
  disabled,
}: TimePickerProps) {
  const labelId = useId()
  const [control, setControl] = useState<HTMLDivElement | null>(null)
  const [inner, setInner] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : inner
  const [hour = "00", minute = "00", second = "00"] = (current ?? "00:00").split(":")
  const twelveHour = hourCycle === 12
  const withSeconds = granularity === "second"
  const pm = Number(hour) >= 12
  const displayedHour = twelveHour ? twoDigits(Number(hour) % 12 || 12) : hour

  const change = (next: string | null) => {
    if (disabled) return
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  const changeTime = (nextHour: string, nextMinute: string, nextSecond: string) => {
    change(
      withSeconds
        ? `${nextHour}:${nextMinute}:${nextSecond}`
        : `${nextHour}:${nextMinute}`
    )
  }

  const picker = (
    <div
      data-slot="time-picker"
      data-hour-cycle={hourCycle}
      data-granularity={granularity}
    >
      {label ? (
        <span data-slot="label" id={labelId}>
          {label}
        </span>
      ) : null}
      <Popover>
        <div
          data-slot="time-picker-control"
          data-disabled={disabled ? "" : undefined}
          ref={setControl}
        >
          <TimeInput
            value={current}
            onValueChange={change}
            hourCycle={hourCycle}
            granularity={granularity}
            disabled={disabled}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : "时间"}
          />
          <PopoverTrigger
            aria-label="选择时间"
            data-variant="ghost"
            disabled={disabled}
          >
            <ClockIcon />
          </PopoverTrigger>
        </div>
        <PopoverContent
          data-time-picker=""
          anchor={control}
          align="start"
          sideOffset={6}
        >
          <PopoverTitle>选择时间</PopoverTitle>
          {twelveHour ? (
            <div data-slot="time-picker-period" role="group" aria-label="上午或下午">
              {[false, true].map((isPm) => (
                <button
                  key={isPm ? "pm" : "am"}
                  type="button"
                  disabled={disabled}
                  aria-pressed={pm === isPm}
                  onClick={() => {
                    if (current !== null && pm === isPm) return
                    const nextHour = Number(hour) % 12 + (isPm ? 12 : 0)
                    changeTime(twoDigits(nextHour), minute, second)
                  }}
                >
                  {isPm ? "PM" : "AM"}
                </button>
              ))}
            </div>
          ) : null}
          <div
            data-slot="time-picker-columns"
            data-seconds={withSeconds ? "" : undefined}
          >
            <TimeColumn
              label="小时"
              value={displayedHour}
              options={twelveHour ? hours12 : hours24}
              onChange={(next) => {
                const nextHour = twelveHour
                  ? twoDigits(Number(next) % 12 + (pm ? 12 : 0))
                  : next
                changeTime(nextHour, minute, second)
              }}
            />
            <TimeColumn
              label="分钟"
              value={minute}
              options={minutesAndSeconds}
              onChange={(next) => changeTime(hour, next, second)}
            />
            {withSeconds ? (
              <TimeColumn
                label="秒"
                value={second}
                options={minutesAndSeconds}
                onChange={(next) => changeTime(hour, minute, next)}
              />
            ) : null}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )

  if (!description && !error) return picker

  return (
    <Field>
      {picker}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
