"use client"

import { CalendarViewport, CalendarTitle } from "./calendar-viewport"
import { DemoFrame } from "./demo-frame"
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
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

function Example() {
  return (
    <Field>
      <FieldLabel>Start date</FieldLabel>
      <DatePicker defaultValue="2026-12-04" fixedWeeks>
        <div data-slot="row">
          <DatePickerInput aria-label="Start date" />
          <DatePickerTrigger data-variant="ghost" aria-label="Choose date">
            <CalendarIcon aria-hidden="true" />
          </DatePickerTrigger>
        </div>
        <DatePickerContent>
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
        </DatePickerContent>
      </DatePicker>
    </Field>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="date-picker">
      <Example />
    </DemoFrame>
  )
}
