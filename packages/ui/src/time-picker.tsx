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
  /** 是否禁用 */
  disabled?: boolean
}

const hours = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0")
)
const minutes = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0")
)

export function TimePicker({
  label,
  description,
  error,
  value,
  defaultValue = "09:30",
  onValueChange,
  hourCycle = 24,
  disabled,
}: TimePickerProps) {
  const labelId = useId()
  const [control, setControl] = useState<HTMLDivElement | null>(null)
  const [inner, setInner] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : inner
  const [hour, minute] = (current ?? "00:00").split(":")

  const change = (next: string | null) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  const control2 = (
    <div data-slot="time-picker">
      {label ? (
        <span data-slot="label" id={labelId}>
          {label}
        </span>
      ) : null}
      <Popover>
        <div data-slot="time-picker-control" ref={setControl}>
          <TimeInput
            value={current}
            onValueChange={change}
            hourCycle={hourCycle}
            disabled={disabled}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : "时间"}
          />
          <PopoverTrigger aria-label="选择时间" data-variant="ghost">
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
          <div data-slot="time-picker-columns">
            <div data-slot="time-picker-column">
              <span data-slot="hint">小时</span>
              <Listbox
                aria-label="小时"
                value={hour}
                onValueChange={(next) =>
                  next !== null && change(`${next}:${minute}`)
                }
              >
                {hours.map((option) => (
                  <ListboxItem key={option} value={option}>
                    {option}
                  </ListboxItem>
                ))}
              </Listbox>
            </div>
            <div data-slot="time-picker-column">
              <span data-slot="hint">分钟</span>
              <Listbox
                aria-label="分钟"
                value={minute}
                onValueChange={(next) =>
                  next !== null && change(`${hour}:${next}`)
                }
              >
                {minutes.map((option) => (
                  <ListboxItem key={option} value={option}>
                    {option}
                  </ListboxItem>
                ))}
              </Listbox>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )

  if (!description && !error) return control2

  return (
    <Field>
      {control2}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
