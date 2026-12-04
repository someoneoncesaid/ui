"use client"

import { useId, useState } from "react"
import { ClockIcon } from "lucide-react"
import { TimeInput } from "@ui-sdk/react/time-input"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover"
import { DemoFrame } from "./demo-frame"

const hours = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0")
)
const minutes = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0")
)

function Example() {
  const labelId = useId()
  const [control, setControl] = useState<HTMLDivElement | null>(null)
  const [value, setValue] = useState<string | null>("09:30")
  const [hour, minute] = (value ?? "00:00").split(":")

  return (
    <div data-slot="time-picker">
      <span data-slot="label" id={labelId}>
        Meeting time
      </span>
      <Popover>
        <div data-slot="time-picker-control" ref={setControl}>
          <TimeInput
            value={value}
            onValueChange={setValue}
            hourCycle={24}
            aria-labelledby={labelId}
          />
          <PopoverTrigger aria-label="Choose time" data-variant="ghost">
            <ClockIcon aria-hidden="true" />
          </PopoverTrigger>
        </div>
        <PopoverContent
          data-time-picker=""
          anchor={control}
          align="start"
          sideOffset={6}
        >
          <PopoverTitle>Choose time</PopoverTitle>
          <div data-slot="time-picker-columns">
            <div data-slot="time-picker-column">
              <span data-slot="hint">Hour</span>
              <Listbox
                aria-label="Hours"
                value={hour}
                onValueChange={(next) =>
                  next !== null && setValue(`${next}:${minute}`)
                }
              >
                {hours.map((hour) => (
                  <ListboxItem key={hour} value={hour}>
                    {hour}
                  </ListboxItem>
                ))}
              </Listbox>
            </div>
            <div data-slot="time-picker-column">
              <span data-slot="hint">Minute</span>
              <Listbox
                aria-label="Minutes"
                value={minute}
                onValueChange={(next) =>
                  next !== null && setValue(`${hour}:${next}`)
                }
              >
                {minutes.map((minute) => (
                  <ListboxItem key={minute} value={minute}>
                    {minute}
                  </ListboxItem>
                ))}
              </Listbox>
            </div>
          </div>
          <PopoverClose data-variant="solid">Done</PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  )
}

function Demo() {
  return (
    <DemoFrame name="time-picker">
      <Example />
    </DemoFrame>
  )
}

export { Example, Demo as default }
