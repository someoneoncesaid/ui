"use client"

import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from "@ui-sdk/react/date-picker"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useState } from "react"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { CalendarViewport, CalendarTitle } from "./calendar-viewport"
import { DemoFrame } from "./demo-frame"

function Example() {
  const [field, setField] = useState<HTMLElement | null>(null)
  return (
    <Field>
      <FieldLabel>Travel dates</FieldLabel>
      <DatePicker
        mode="range"
        months={2}
        fixedWeeks
        defaultValue={["2026-12-12", "2026-12-18"]}
      >
        <div data-slot="row" ref={setField}>
          <DatePickerInput aria-label="Check in" placeholder="Check in" />
          <span data-slot="hint">–</span>
          <DatePickerInput end aria-label="Check out" placeholder="Check out" />
          <DatePickerTrigger
            data-variant="ghost"
            aria-label="Choose date range"
          >
            <CalendarIcon aria-hidden="true" />
          </DatePickerTrigger>
        </div>
        <DatePickerContent anchor={field} align="start" data-date-range="">
          <div data-slot="row">
            <CalendarHeading>
              {({ month, label }) => (
                <CalendarTitle month={month} label={label} />
              )}
            </CalendarHeading>
            <CalendarPrevious data-variant="ghost">
              <ChevronLeftIcon aria-hidden="true" />
            </CalendarPrevious>
            <CalendarNext data-variant="ghost">
              <ChevronRightIcon aria-hidden="true" />
            </CalendarNext>
          </div>
          <div data-slot="row">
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
            <CalendarViewport>
              <CalendarGrid offset={1}>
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
          </div>
        </DatePickerContent>
      </DatePicker>
    </Field>
  )
}

function Demo() {
  return (
    <DemoFrame name="date-range-picker">
      <Example />
    </DemoFrame>
  )
}

export { Example, Demo as default }
