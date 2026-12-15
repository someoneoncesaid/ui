"use client"

import type { ChangeDetails } from "@ui-sdk/core"
import { addDays, daysBetween, isISODate, weekday } from "@ui-sdk/react/date"
import {
  CalendarHeading as CalendarHeadingPrimitive,
  CalendarNext as CalendarNextPrimitive,
  CalendarPrevious as CalendarPreviousPrimitive,
  DatePicker as DatePickerPrimitive,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
  createDatePickerController,
  type DatePickerOpenChangeReason,
  type DatePickerValueChangeReason,
} from "@ui-sdk/react/date-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  useFieldControl,
} from "@ui-sdk/react/field"
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react"
import { CalendarMonthGrid } from "./calendar"
import { CalendarTitle } from "./calendar-viewport"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./icons"

export type DatePickerGranularity = "day" | "minute" | "second"

type DateValue = string | [string, string] | null

type DatePreset = {
  label: ReactNode
  value: DateValue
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
  /**
   * 时间精度。默认 `"day"` 只选择日期；`"minute"` 选择到分钟；`"second"` 选择到秒。
   */
  granularity?: DatePickerGranularity
}

type TimeGranularity = Exclude<DatePickerGranularity, "day">

type TimePoint = {
  date: string
  hour: number
  minute: number
  second: number
}

type SideDraft = {
  date: string | null
  hour: number
  minute: number
  second: number
}

type TimeDraft = {
  start: SideDraft
  end: SideDraft
}

const padTwo = (value: number) => String(value).padStart(2, "0")
const HOUR_OPTIONS = Array.from({ length: 24 }, (_, value) => padTwo(value))
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, value) => padTwo(value))

function createDetails<Reason extends string>(
  reason: Reason,
  event?: Event
): ChangeDetails<Reason> {
  let canceled = false
  const source: ChangeDetails["source"] =
    typeof KeyboardEvent !== "undefined" && event instanceof KeyboardEvent
      ? "keyboard"
      : event
        ? "mouse"
        : "programmatic"
  return {
    reason,
    event,
    source,
    cancel() {
      canceled = true
    },
    get canceled() {
      return canceled
    },
  } as unknown as ChangeDetails<Reason>
}

function parseDateTime(
  raw: unknown,
  granularity: TimeGranularity
): TimePoint | null {
  if (typeof raw !== "string") return null
  const match =
    /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(raw)
  if (!match || !isISODate(match[1])) return null
  const hour = match[2] === undefined ? 0 : Number(match[2])
  const minute = match[3] === undefined ? 0 : Number(match[3])
  const second = match[4] === undefined ? 0 : Number(match[4])
  if (hour > 23 || minute > 59 || second > 59) return null
  return {
    date: match[1],
    hour,
    minute,
    second: granularity === "second" ? second : 0,
  }
}

function formatTimePart(
  point: Pick<TimePoint, "hour" | "minute" | "second">,
  granularity: TimeGranularity
) {
  const base = `${padTwo(point.hour)}:${padTwo(point.minute)}`
  return granularity === "second"
    ? `${base}:${padTwo(point.second)}`
    : base
}

function formatDateTime(point: TimePoint, granularity: TimeGranularity) {
  return `${point.date}T${formatTimePart(point, granularity)}`
}

function timeTextOf(raw: unknown, granularity: TimeGranularity) {
  const point = parseDateTime(raw, granularity)
  return point ? formatTimePart(point, granularity) : null
}

function normalizeSingle(
  raw: unknown,
  granularity: TimeGranularity
): string | null {
  const point = parseDateTime(raw, granularity)
  return point ? formatDateTime(point, granularity) : null
}

function normalizeRange(
  raw: unknown,
  granularity: TimeGranularity
): [string, string] | null {
  if (!Array.isArray(raw) || raw.length !== 2) return null
  const start = parseDateTime(raw[0], granularity)
  const end = parseDateTime(raw[1], granularity)
  if (!start || !end) return null
  return [
    formatDateTime(start, granularity),
    formatDateTime(end, granularity),
  ]
}

function normalizeTimeValue(
  mode: "single" | "range",
  raw: unknown,
  granularity: TimeGranularity
): DateValue {
  return mode === "range"
    ? normalizeRange(raw, granularity)
    : normalizeSingle(raw, granularity)
}

function emptySide(): SideDraft {
  return { date: null, hour: 0, minute: 0, second: 0 }
}

function sideFromPoint(point: TimePoint): SideDraft {
  return {
    date: point.date,
    hour: point.hour,
    minute: point.minute,
    second: point.second,
  }
}

function draftFromValue(
  value: DateValue,
  mode: "single" | "range",
  granularity: TimeGranularity
): TimeDraft {
  if (mode === "range") {
    if (Array.isArray(value)) {
      const start = parseDateTime(value[0], granularity)
      const end = parseDateTime(value[1], granularity)
      return {
        start: start ? sideFromPoint(start) : emptySide(),
        end: end ? sideFromPoint(end) : emptySide(),
      }
    }
    return { start: emptySide(), end: emptySide() }
  }
  const point = parseDateTime(value, granularity)
  return {
    start: point ? sideFromPoint(point) : emptySide(),
    end: emptySide(),
  }
}

function presetDateValue(
  raw: DateValue,
  mode: "single" | "range",
  granularity: TimeGranularity
): DateValue {
  if (mode === "range") {
    if (!Array.isArray(raw) || raw.length !== 2) return null
    const start = parseDateTime(raw[0], granularity)
    const end = parseDateTime(raw[1], granularity)
    return start && end ? [start.date, end.date] : null
  }
  const point = parseDateTime(raw, granularity)
  return point ? point.date : null
}

function mergeDateOnlyValue(
  raw: unknown,
  mode: "single" | "range",
  committed: DateValue,
  granularity: TimeGranularity
): DateValue {
  const timeOf = (rawValue: unknown) => {
    const point = parseDateTime(rawValue, granularity)
    return point
      ? { hour: point.hour, minute: point.minute, second: point.second }
      : { hour: 0, minute: 0, second: 0 }
  }
  if (mode === "range") {
    if (
      !Array.isArray(raw) ||
      typeof raw[0] !== "string" ||
      typeof raw[1] !== "string" ||
      !isISODate(raw[0]) ||
      !isISODate(raw[1])
    ) {
      return null
    }
    const committedRange = Array.isArray(committed) ? committed : null
    return [
      formatDateTime(
        { date: raw[0], ...timeOf(committedRange?.[0]) },
        granularity
      ),
      formatDateTime(
        { date: raw[1], ...timeOf(committedRange?.[1]) },
        granularity
      ),
    ]
  }
  if (typeof raw !== "string" || !isISODate(raw)) return null
  return formatDateTime({ date: raw, ...timeOf(committed) }, granularity)
}

type PresetRules = {
  disabled?: boolean
  readOnly?: boolean
  min?: string
  max?: string
  unavailable?: unknown
  minDays?: number
  maxDays?: number
  allowUnavailable?: boolean
}

function isUnavailableDate(date: string, unavailable: unknown): boolean {
  if (!unavailable) return false
  const list = Array.isArray(unavailable) ? unavailable : [unavailable]
  return list.some((matcher) => {
    if (typeof matcher === "string") return date === matcher
    if (typeof matcher === "function") return Boolean(matcher(date))
    if (!matcher || typeof matcher !== "object") return false
    const rule = matcher as Record<string, any>
    if ("from" in rule && "to" in rule) {
      return date >= rule.from && date <= rule.to
    }
    if ("weekday" in rule) {
      return Array.isArray(rule.weekday) && rule.weekday.includes(weekday(date))
    }
    if ("before" in rule) return date < rule.before
    if ("after" in rule) return date > rule.after
    return false
  })
}

function isPresetPickable(
  raw: DateValue,
  mode: "single" | "range",
  granularity: TimeGranularity,
  rules: PresetRules
) {
  if (rules.disabled || rules.readOnly) return false
  if (raw === null) return true
  const normalized = normalizeTimeValue(mode, raw, granularity)
  if (normalized === null) return false
  const allowedDate = (date: string) => {
    if (rules.min && date < rules.min) return false
    if (rules.max && date > rules.max) return false
    if (isUnavailableDate(date, rules.unavailable)) return false
    return true
  }
  if (mode === "range") {
    const [startValue, endValue] = normalized as [string, string]
    const start = startValue.slice(0, 10)
    const end = endValue.slice(0, 10)
    if (start > end || !allowedDate(start) || !allowedDate(end)) return false
    const length = daysBetween(start, end) + 1
    if (rules.minDays !== undefined && length < rules.minDays) return false
    if (rules.maxDays !== undefined && length > rules.maxDays) return false
    if (!rules.allowUnavailable) {
      for (let date = start; date <= end; date = addDays(date, 1)) {
        if (isUnavailableDate(date, rules.unavailable)) return false
      }
    }
    return true
  }
  return allowedDate((normalized as string).slice(0, 10))
}

function TimeColumn({
  side,
  part,
  label,
  ariaLabel,
  value,
  options,
  disabled,
  invalid,
  active,
  onChange,
}: {
  side: "start" | "end"
  part: "hour" | "minute" | "second"
  label: string
  ariaLabel: string
  value: string
  options: readonly string[]
  disabled?: boolean
  invalid?: boolean
  active?: boolean
  onChange: (next: number) => void
}) {
  const listRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!active) return
    const list = listRef.current
    if (!list) return
    const selected = list.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!selected) return
    const listRect = list.getBoundingClientRect()
    const itemRect = selected.getBoundingClientRect()
    if (!listRect.height) return
    list.scrollTop +=
      itemRect.top -
      listRect.top -
      (listRect.height - itemRect.height) / 2
  }, [value, active])

  const handleKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    current: string
  ) => {
    if (disabled) return
    const index = options.indexOf(current)
    let nextIndex = index
    switch (event.key) {
      case "ArrowDown":
        nextIndex = Math.min(options.length - 1, index + 1)
        break
      case "ArrowUp":
        nextIndex = Math.max(0, index - 1)
        break
      case "PageDown":
        nextIndex = Math.min(options.length - 1, index + 10)
        break
      case "PageUp":
        nextIndex = Math.max(0, index - 10)
        break
      case "Home":
        nextIndex = 0
        break
      case "End":
        nextIndex = options.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
    if (nextIndex === index) return
    onChange(Number(options[nextIndex]))
    listRef.current
      ?.querySelector<HTMLButtonElement>(
        `[data-value="${options[nextIndex]}"]`
      )
      ?.focus()
  }

  return (
    <div data-slot="date-picker-time-column" data-part={part}>
      <span data-slot="date-picker-time-column-label" aria-hidden="true">
        {label}
      </span>
      <div
        className="date-picker-time-list"
        data-slot="date-picker-time-list"
        data-side={side}
        data-part={part}
        role="listbox"
        aria-label={ariaLabel}
        aria-invalid={invalid ? true : undefined}
        aria-orientation="vertical"
        ref={listRef}
      >
        {options.map((option) => {
          const selected = option === value
          return (
            <button
              key={option}
              type="button"
              data-slot="date-picker-time-option"
              data-value={option}
              role="option"
              aria-selected={selected}
              data-selected={selected ? "" : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(Number(option))}
              onKeyDown={(event) => handleKeyDown(event, option)}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function useFieldsetDisabled(ref: RefObject<HTMLElement | null>) {
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const fieldsets: HTMLFieldSetElement[] = []
    for (let node = element.parentElement; node; node = node.parentElement) {
      if (node instanceof HTMLFieldSetElement) fieldsets.push(node)
    }
    if (!fieldsets.length) return
    const check = () => {
      const now = fieldsets.some((fieldset) => {
        if (!fieldset.disabled) return false
        const legend = fieldset.querySelector(":scope > legend")
        return !legend?.contains(element)
      })
      setFieldsetDisabled((previous) => (previous === now ? previous : now))
    }
    check()
    const observer = new MutationObserver(check)
    for (const fieldset of fieldsets) {
      observer.observe(fieldset, {
        attributes: true,
        attributeFilter: ["disabled"],
        childList: true,
      })
    }
    return () => observer.disconnect()
  }, [ref])

  return fieldsetDisabled
}

export function DatePicker(props: DatePickerProps) {
  const granularity = props.granularity ?? "day"
  if (granularity !== "day") {
    return (
      <TimeDatePicker
        {...props}
        granularity={granularity as TimeGranularity}
      />
    )
  }
  return <DayDatePicker {...props} />
}

function DayDatePicker({
  granularity: _granularity,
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
    <CalendarMonthGrid key={offset} offset={offset} title={months > 1} />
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
                <CalendarPreviousPrimitive data-variant="ghost">
                  <ChevronLeftIcon />
                </CalendarPreviousPrimitive>
              ) : null}
              <CalendarHeadingPrimitive>
                {({ month, label }) =>
                  months > 1 ? (
                    <span data-slot="calendar-announcement">{label}</span>
                  ) : (
                    <CalendarTitle month={month} label={label} />
                  )
                }
              </CalendarHeadingPrimitive>
              {range ? (
                <CalendarPreviousPrimitive data-variant="ghost">
                  <ChevronLeftIcon />
                </CalendarPreviousPrimitive>
              ) : null}
              <CalendarNextPrimitive data-variant="ghost">
                <ChevronRightIcon />
              </CalendarNextPrimitive>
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

function TimeDatePicker({
  granularity,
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
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  name,
  startName,
  endName,
  form,
  disabled,
  readOnly,
  required,
  controller: userController,
  closeOnSelect: _closeOnSelect,
  ...props
}: DatePickerProps & { granularity: TimeGranularity }) {
  const range = mode === "range"
  const field = useFieldControl()
  const isControlled = value !== undefined
  const [innerValue, setInnerValue] = useState<DateValue>(() =>
    normalizeTimeValue(mode, defaultValue, granularity)
  )
  const committed = normalizeTimeValue(
    mode,
    isControlled ? value : innerValue,
    granularity
  )
  const committedKey = JSON.stringify(committed)
  const initialValue = normalizeTimeValue(mode, defaultValue, granularity)

  const isControlledOpen = open !== undefined
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false)
  const actualOpen = isControlledOpen ? Boolean(open) : innerOpen

  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [draft, setDraft] = useState<TimeDraft>(() =>
    draftFromValue(committed, mode, granularity)
  )
  const rangeAnchorRef = useRef<string | null>(null)
  const pendingPresetRef = useRef<number | null>(null)
  const markerRef = useRef<HTMLInputElement>(null)
  const fieldsetDisabled = useFieldsetDisabled(markerRef)
  const isDisabled = Boolean(disabled || field?.disabled || fieldsetDisabled)
  const isReadOnly = Boolean(readOnly)
  const [internalController] = useState(createDatePickerController)
  const datePickerController = useMemo(() => {
    if (!userController) return internalController
    const attach = Symbol.for("ui-sdk.controller.attach")
    const detach = Symbol.for("ui-sdk.controller.detach")
    const attached = Symbol.for("ui-sdk.controller.attached")
    return {
      [attach](api: unknown) {
        ;(internalController as any)[attach]?.(api)
        ;(userController as any)[attach]?.(api)
      },
      [detach](api: unknown) {
        ;(internalController as any)[detach]?.(api)
        ;(userController as any)[detach]?.(api)
      },
      get [attached]() {
        return Boolean(
          (internalController as any)[attached] &&
            (userController as any)[attached]
        )
      },
    } as unknown as typeof userController
  }, [internalController, userController])

  const committedRef = useRef(committed)
  committedRef.current = committed
  const prevOpenRef = useRef(actualOpen)
  const prevCommittedKeyRef = useRef(committedKey)

  useEffect(() => {
    if (
      prevOpenRef.current === actualOpen &&
      prevCommittedKeyRef.current === committedKey
    ) {
      return
    }
    prevOpenRef.current = actualOpen
    prevCommittedKeyRef.current = committedKey
    setDraft(draftFromValue(committedRef.current, mode, granularity))
    rangeAnchorRef.current = null
    pendingPresetRef.current = null
  }, [actualOpen, committedKey, mode, granularity])

  const latestRef = useRef({
    isControlled,
    mode,
    granularity,
    initialValue,
    committedKey,
    onValueChange,
  })
  latestRef.current = {
    isControlled,
    mode,
    granularity,
    initialValue,
    committedKey,
    onValueChange,
  }

  useEffect(() => {
    const handleReset = (event: Event) => {
      const marker = markerRef.current
      if (!marker || event.target !== marker.form) return
      window.setTimeout(() => {
        if (event.defaultPrevented) return
        const latest = latestRef.current
        if (latest.isControlled) return
        const initial = latest.initialValue
        const initialKey = JSON.stringify(initial)
        setInnerValue(initial)
        setDraft(
          draftFromValue(initial, latest.mode, latest.granularity)
        )
        rangeAnchorRef.current = null
        pendingPresetRef.current = null
        if (initialKey !== latest.committedKey) {
          latest.onValueChange?.(
            initial,
            createDetails<DatePickerValueChangeReason>("reset")
          )
        }
      }, 0)
    }
    document.addEventListener("reset", handleReset, true)
    return () => document.removeEventListener("reset", handleReset, true)
  }, [])

  const commitValue = (
    rawNext: DateValue,
    details: ChangeDetails<DatePickerValueChangeReason>
  ) => {
    const next = normalizeTimeValue(mode, rawNext, granularity)
    if (JSON.stringify(next) === committedKey) return true
    onValueChange?.(next, details)
    if (details.canceled) return false
    if (!isControlled) setInnerValue(next)
    return true
  }

  const updateTime = (
    side: "start" | "end",
    part: "hour" | "minute" | "second",
    nextValue: number
  ) => {
    setDraft((previous) => ({
      ...previous,
      [side]: { ...previous[side], [part]: nextValue },
    }))
  }

  const applyDraftDates = (raw: unknown) => {
    if (range) {
      if (
        Array.isArray(raw) &&
        typeof raw[0] === "string" &&
        typeof raw[1] === "string"
      ) {
        const [startDate, endDate] = raw
        setDraft((previous) => ({
          start: { ...previous.start, date: startDate },
          end: { ...previous.end, date: endDate },
        }))
      }
      return
    }
    const date = typeof raw === "string" ? raw : null
    setDraft((previous) => ({
      ...previous,
      start: { ...previous.start, date },
    }))
  }

  const handlePrimitiveValueChange: NonNullable<
    ComponentProps<typeof DatePickerPrimitive>["onValueChange"]
  > = (next, details) => {
    const dateValue = next as DateValue
    if (details.reason === "preset-press") {
      const index = pendingPresetRef.current
      pendingPresetRef.current = null
      const preset = index !== null ? presets?.[index] : undefined
      rangeAnchorRef.current = null
      if (preset) {
        setDraft(
          draftFromValue(
            normalizeTimeValue(mode, preset.value, granularity),
            mode,
            granularity
          )
        )
      }
      return
    }
    if (details.reason === "item-press") {
      if (range) rangeAnchorRef.current = null
      applyDraftDates(dateValue)
      return
    }
    if (details.reason === "clear-press") {
      rangeAnchorRef.current = null
      const accepted = commitValue(null, details)
      if (accepted) {
        setDraft(draftFromValue(null, mode, granularity))
      }
      return
    }
    if (details.reason === "input-commit" || details.reason === "imperative") {
      const nextFull = mergeDateOnlyValue(
        dateValue,
        mode,
        committed,
        granularity
      )
      rangeAnchorRef.current = null
      const accepted = commitValue(nextFull, details)
      if (accepted) {
        setDraft(draftFromValue(nextFull, mode, granularity))
      }
      return
    }
  }

  const handlePrimitiveOpenChange: NonNullable<
    DatePickerProps["onOpenChange"]
  > = (next, details) => {
    onOpenChange?.(next, details)
    if (details.canceled) return
    setDraft(draftFromValue(committedRef.current, mode, granularity))
    rangeAnchorRef.current = null
    pendingPresetRef.current = null
    if (!isControlledOpen) setInnerOpen(next)
  }

  const closeAfterAction = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const details = createDetails<DatePickerOpenChangeReason>(
      "close-press",
      event.nativeEvent
    )
    onOpenChange?.(false, details)
    if (details.canceled) return
    rangeAnchorRef.current = null
    pendingPresetRef.current = null
    if (!isControlledOpen) setInnerOpen(false)
  }

  const handleConfirm = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const start = draft.start.date
    const end = draft.end.date
    if (isDisabled || isReadOnly || !start || (range && !end)) return
    if (hasOrderError) return
    const startPoint: TimePoint = {
      date: start,
      hour: draft.start.hour,
      minute: draft.start.minute,
      second: granularity === "second" ? draft.start.second : 0,
    }
    const next: DateValue = range
      ? [
          formatDateTime(startPoint, granularity),
          formatDateTime(
            {
              date: end!,
              hour: draft.end.hour,
              minute: draft.end.minute,
              second: granularity === "second" ? draft.end.second : 0,
            },
            granularity
          ),
        ]
      : formatDateTime(startPoint, granularity)
    const details = createDetails<DatePickerValueChangeReason>(
      "item-press",
      event.nativeEvent
    )
    if (!commitValue(next, details)) return
    setDraft(draftFromValue(next, mode, granularity))
    closeAfterAction(event)
  }

  const handleCancel = (event: ReactMouseEvent<HTMLButtonElement>) => {
    setDraft(draftFromValue(committedRef.current, mode, granularity))
    closeAfterAction(event)
  }

  const handleContentClickCapture: NonNullable<
    ComponentProps<"div">["onClickCapture"]
  > = (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (isDisabled || isReadOnly) return
    const day = target.closest<HTMLElement>('[data-slot="calendar-day"]')
    if (day) {
      if (day.closest('[data-slot="calendar-outgoing"]')) return
      if (
        day.getAttribute("aria-disabled") === "true" ||
        day.hasAttribute("data-disabled")
      ) {
        return
      }
      const date = day.dataset.value
      if (!date || !range) return
      if (rangeAnchorRef.current === null) {
        rangeAnchorRef.current = date
        setDraft((previous) => ({
          start: { ...previous.start, date },
          end: { ...previous.end, date: null },
        }))
      }
      return
    }
  }

  const handleContentKeyDownCapture: NonNullable<
    ComponentProps<"div">["onKeyDownCapture"]
  > = (event) => {
    const target = event.target
    if (
      !(target instanceof Element) ||
      !target.closest('[data-slot="calendar-day"]')
    ) {
      return
    }
    if (event.key === "Escape" && rangeAnchorRef.current !== null) {
      rangeAnchorRef.current = null
      setDraft(draftFromValue(committedRef.current, mode, granularity))
      return
    }
    if (
      range &&
      rangeAnchorRef.current === null &&
      (event.key === "Enter" || event.key === " ") &&
      !isDisabled &&
      !isReadOnly
    ) {
      const day = target.closest<HTMLElement>('[data-slot="calendar-day"]')
      if (
        !day ||
        day.closest('[data-slot="calendar-outgoing"]') ||
        day.getAttribute("aria-disabled") === "true" ||
        day.hasAttribute("data-disabled")
      ) {
        return
      }
      const date = day.dataset.value
      if (!date) return
      rangeAnchorRef.current = date
      setDraft((previous) => ({
        start: { ...previous.start, date },
        end: { ...previous.end, date: null },
      }))
    }
  }

  const compareTimes = (first: SideDraft, second: SideDraft) => {
    if (first.hour !== second.hour) return first.hour - second.hour
    if (first.minute !== second.minute) return first.minute - second.minute
    if (granularity === "second" && first.second !== second.second) {
      return first.second - second.second
    }
    return 0
  }

  const hasOrderError = Boolean(
    range &&
      draft.start.date &&
      draft.end.date &&
      (draft.start.date > draft.end.date ||
        (draft.start.date === draft.end.date &&
          compareTimes(draft.start, draft.end) > 0))
  )
  const incomplete = range
    ? !draft.start.date || !draft.end.date
    : !draft.start.date
  const confirmDisabled =
    isDisabled || isReadOnly || incomplete || hasOrderError

  const presetRules: PresetRules = {
    disabled: isDisabled,
    readOnly: isReadOnly,
    min: props.min,
    max: props.max,
    unavailable: props.unavailable,
    minDays: props.minDays,
    maxDays: props.maxDays,
    allowUnavailable: props.allowUnavailable,
  }

  const draftFullValue: DateValue = range
    ? draft.start.date && draft.end.date
      ? [
          formatDateTime(
            {
              date: draft.start.date,
              hour: draft.start.hour,
              minute: draft.start.minute,
              second: granularity === "second" ? draft.start.second : 0,
            },
            granularity
          ),
          formatDateTime(
            {
              date: draft.end.date,
              hour: draft.end.hour,
              minute: draft.end.minute,
              second: granularity === "second" ? draft.end.second : 0,
            },
            granularity
          ),
        ]
      : null
    : draft.start.date
      ? formatDateTime(
          {
            date: draft.start.date,
            hour: draft.start.hour,
            minute: draft.start.minute,
            second: granularity === "second" ? draft.start.second : 0,
          },
          granularity
        )
      : null

  const handlePresetClick = (
    event: ReactMouseEvent<HTMLButtonElement>,
    index: number
  ) => {
    const preset = presets?.[index]
    if (!preset) return
    if (!isPresetPickable(preset.value, mode, granularity, presetRules)) return
    const normalized = normalizeTimeValue(
      mode,
      preset.value,
      granularity
    )
    setDraft(draftFromValue(normalized, mode, granularity))
    rangeAnchorRef.current = null
    pendingPresetRef.current = index
    const dateOnly = presetDateValue(preset.value, mode, granularity)
    ;(internalController as any).setValue?.(dateOnly, {
      reason: "preset-press",
      event: event.nativeEvent,
    })
    pendingPresetRef.current = null
  }

  const committedTimeText =
    !range && typeof committed === "string"
      ? timeTextOf(committed, granularity)
      : null
  const committedRangeTimes: [string | null, string | null] =
    range && Array.isArray(committed)
      ? [
          timeTextOf(committed[0], granularity),
          timeTextOf(committed[1], granularity),
        ]
      : [null, null]

  const startDisplayTime =
    actualOpen && draft.start.date
      ? formatTimePart(draft.start, granularity)
      : range
        ? committedRangeTimes[0]
        : committedTimeText
  const endDisplayTime =
    actualOpen && draft.end.date
      ? formatTimePart(draft.end, granularity)
      : committedRangeTimes[1]

  const committedDateValue: DateValue = range
    ? Array.isArray(committed)
      ? [
          committed[0].slice(0, 10),
          committed[1].slice(0, 10),
        ]
      : null
    : typeof committed === "string"
      ? committed.slice(0, 10)
      : null
  const draftDateValue: DateValue = range
    ? draft.start.date && draft.end.date
      ? [draft.start.date, draft.end.date]
      : null
    : draft.start.date
  const underlyingValue: DateValue = actualOpen
    ? draftDateValue
    : committedDateValue

  const fieldName = field?.name
  const submittedValues =
    mode === "range"
      ? [
          {
            name: startName ?? name ?? fieldName,
            value: Array.isArray(committed) ? committed[0] : "",
          },
          {
            name: endName ?? name ?? fieldName,
            value: Array.isArray(committed) ? committed[1] : "",
          },
        ]
      : [
          {
            name: name ?? fieldName,
            value: typeof committed === "string" ? committed : "",
          },
        ]

  const grids = Array.from({ length: Math.max(1, months) }, (_, offset) => (
    <CalendarMonthGrid key={offset} offset={offset} title={months > 1} />
  ))

  const handleNow = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const now = new Date()
    const date = `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}`
    setDraft((previous) => ({
      ...previous,
      start: {
        date,
        hour: now.getHours(),
        minute: now.getMinutes(),
        second: granularity === "second" ? now.getSeconds() : 0,
      },
    }))
    rangeAnchorRef.current = null
    pendingPresetRef.current = null
    if (props.month === undefined) {
      ;(internalController as any).setMonth?.(date.slice(0, 7), {
        reason: "imperative",
        event: event.nativeEvent,
      })
    }
  }

  const selectedTimeSummary = range
    ? `${formatTimePart(draft.start, granularity)} – ${formatTimePart(
        draft.end,
        granularity
      )}`
    : formatTimePart(draft.start, granularity)

  const renderTimeGroup = (side: "start" | "end") => {
    const part = draft[side]
    const sideLabel = side === "start" ? "开始" : "结束"
    const labelPrefix = range ? sideLabel : ""
    const groupLabel = range ? `${sideLabel}时间` : "时间"
    const invalidEnd = range && side === "end" && hasOrderError
    const disabled = isDisabled || isReadOnly
    return (
      <div
        key={side}
        data-slot="date-picker-time-group"
        data-side={side}
        role="group"
        aria-label={groupLabel}
      >
        {range ? (
          <span data-slot="date-picker-time-group-label">{groupLabel}</span>
        ) : null}
        <div
          data-slot="date-picker-time-columns"
          data-seconds={granularity === "second" ? "" : undefined}
        >
          <TimeColumn
            side={side}
            part="hour"
            label="时"
            ariaLabel={`${labelPrefix}小时`}
            value={padTwo(part.hour)}
            options={HOUR_OPTIONS}
            disabled={disabled}
            invalid={invalidEnd}
            active={actualOpen}
            onChange={(value) => updateTime(side, "hour", value)}
          />
          <TimeColumn
            side={side}
            part="minute"
            label="分"
            ariaLabel={`${labelPrefix}分钟`}
            value={padTwo(part.minute)}
            options={MINUTE_OPTIONS}
            disabled={disabled}
            invalid={invalidEnd}
            active={actualOpen}
            onChange={(value) => updateTime(side, "minute", value)}
          />
          {granularity === "second" ? (
            <TimeColumn
              side={side}
              part="second"
              label="秒"
              ariaLabel={`${labelPrefix}秒`}
              value={padTwo(part.second)}
              options={MINUTE_OPTIONS}
              disabled={disabled}
              invalid={invalidEnd}
              active={actualOpen}
              onChange={(value) => updateTime(side, "second", value)}
            />
          ) : null}
        </div>
      </div>
    )
  }

  const hiddenFields = (
    <>
      {submittedValues.map(({ name: fieldFieldName, value }, index) =>
        fieldFieldName ? (
          <input
            key={index}
            type="hidden"
            data-slot="date-picker-hidden-input"
            name={fieldFieldName}
            value={value}
            form={form}
            disabled={isDisabled || undefined}
          />
        ) : null
      )}
      <input
        ref={markerRef}
        type="hidden"
        data-slot="date-picker-form-anchor"
        form={form}
      />
    </>
  )

  const defaultBody = (
    <>
      <div data-slot="row" ref={range ? setAnchor : undefined}>
        <DatePickerInput
          aria-label={
            range ? "Start date" : typeof label === "string" ? label : "Date"
          }
          placeholder={placeholder}
          {...inputProps}
        />
        {startDisplayTime ? (
          <span data-slot="date-picker-time-value">{startDisplayTime}</span>
        ) : null}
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
            {endDisplayTime ? (
              <span data-slot="date-picker-time-value">{endDisplayTime}</span>
            ) : null}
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
        data-date-picker-time=""
        data-granularity={granularity}
        onClickCapture={handleContentClickCapture}
        onKeyDownCapture={handleContentKeyDownCapture}
      >
        <div data-slot="row">
          {!range ? (
            <CalendarPreviousPrimitive data-variant="ghost">
              <ChevronLeftIcon />
            </CalendarPreviousPrimitive>
          ) : null}
          <CalendarHeadingPrimitive>
            {({ month, label: headingLabel }) =>
              months > 1 ? (
                <span data-slot="calendar-announcement">{headingLabel}</span>
              ) : (
                <CalendarTitle month={month} label={headingLabel} />
              )
            }
          </CalendarHeadingPrimitive>
          {range ? (
            <CalendarPreviousPrimitive data-variant="ghost">
              <ChevronLeftIcon />
            </CalendarPreviousPrimitive>
          ) : null}
          <CalendarNextPrimitive data-variant="ghost">
            <ChevronRightIcon />
          </CalendarNextPrimitive>
        </div>
        {range || months > 1 ? (
          <div data-slot="row" data-date-range-months="">
            {grids}
          </div>
        ) : (
          grids
        )}
        <div data-slot="date-picker-time-panel">
          {presets?.length ? (
            <div data-slot="date-picker-time-presets">
              {presets.map((preset, index) => {
                const normalizedPreset = normalizeTimeValue(
                  mode,
                  preset.value,
                  granularity
                )
                const selected =
                  JSON.stringify(draftFullValue) ===
                  JSON.stringify(normalizedPreset)
                const presetDisabled = !isPresetPickable(
                  preset.value,
                  mode,
                  granularity,
                  presetRules
                )
                return (
                  <button
                    key={`${index}-${JSON.stringify(preset.value)}`}
                    type="button"
                    data-slot="date-picker-preset"
                    data-variant="ghost"
                    aria-pressed={selected}
                    data-selected={selected ? "" : undefined}
                    disabled={presetDisabled || undefined}
                    onClick={(event) => handlePresetClick(event, index)}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          ) : null}
          <div data-slot="date-picker-time-lists">
            {renderTimeGroup("start")}
            {range ? renderTimeGroup("end") : null}
          </div>
          {hasOrderError ? (
            <div data-slot="date-picker-time-error" role="alert">
              结束时间不能早于开始时间
            </div>
          ) : null}
          <div data-slot="date-picker-time-footer">
            <span data-slot="date-picker-time-summary">
              {selectedTimeSummary}
            </span>
            <div data-slot="date-picker-time-actions">
              <button
                type="button"
                data-slot="date-picker-cancel"
                onClick={handleCancel}
              >
                取消
              </button>
              {!range ? (
                <button
                  type="button"
                  data-slot="date-picker-now"
                  disabled={isDisabled || isReadOnly}
                  onClick={handleNow}
                >
                  此刻
                </button>
              ) : null}
              <button
                type="button"
                data-slot="date-picker-confirm"
                disabled={confirmDisabled}
                onClick={handleConfirm}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      </DatePickerContent>
      {hiddenFields}
    </>
  )

  const control = (
    <DatePickerPrimitive
      {...props}
      mode={mode}
      months={months}
      weekdayFormat={weekdayFormat}
      value={underlyingValue}
      onValueChange={handlePrimitiveValueChange}
      open={actualOpen}
      onOpenChange={handlePrimitiveOpenChange}
      closeOnSelect={false}
      name=""
      disabled={isDisabled}
      readOnly={readOnly}
      required={required}
      controller={datePickerController}
      data-granularity={granularity}
    >
      {children == null ? (
        defaultBody
      ) : typeof children === "function" ? (
        (state: any) => (
          <>
            {children(state)}
            {hiddenFields}
          </>
        )
      ) : (
        <>
          {children}
          {hiddenFields}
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
} from "./calendar"
export {
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
}
