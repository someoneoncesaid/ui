"use client"

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode
} from "react"
import {
  NumberInput as NumberInputPrimitive,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor
} from "@ui-sdk/react/number-input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { MinusIcon, PlusIcon } from "./icons"
import { RollingNumber } from "./rolling-number"

function NumberReadout({ value }: { value: number | null }) {
  const mirror = useRef<HTMLSpanElement>(null)
  const [text, setText] = useState("")
  useLayoutEffect(() => {
    const input = mirror.current?.parentElement?.querySelector("input")
    if (!input) return
    const frame = requestAnimationFrame(() => setText(input.value))
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <span ref={mirror} data-slot="number-input-readout" aria-hidden="true">
      {value !== null && text ? (
        <RollingNumber value={value} text={text} />
      ) : null}
    </span>
  )
}

function showNumberLimit(event: KeyboardEvent<HTMLDivElement>) {
  if (
    !(event.target instanceof HTMLInputElement) ||
    event.target.disabled ||
    event.target.readOnly ||
    (event.key !== "ArrowUp" && event.key !== "ArrowDown")
  )
    return

  const step = event.key === "ArrowUp" ? "increment" : "decrement"
  const button = event.currentTarget.querySelector(
    `[data-slot="number-input-${step}"][data-at-bound]`
  )
  if (button) showLimitFeedback(event.currentTarget, button, step)
}

function showPointerLimit(event: PointerEvent<HTMLDivElement>) {
  if (event.button !== 0 || event.target !== event.currentTarget) return
  const group = event.currentTarget
  const input = group.querySelector("input")
  if (!input || input.disabled || input.readOnly) return

  for (const step of ["decrement", "increment"] as const) {
    const button = group.querySelector(
      `[data-slot="number-input-${step}"][data-at-bound]`
    )
    if (!button) continue
    const { left, right, top, bottom } = button.getBoundingClientRect()
    if (
      event.clientX >= left &&
      event.clientX < right &&
      event.clientY >= top &&
      event.clientY < bottom
    ) {
      showLimitFeedback(group, button, step)
      break
    }
  }
}

function showLimitFeedback(
  group: HTMLElement,
  button: Element,
  step: "decrement" | "increment"
) {
  for (const animation of button.getAnimations()) {
    if (animation.id === "number-limit-color") animation.cancel()
  }
  const tint = button.animate(
    [{ color: "var(--tile-warning)" }, { color: "var(--line-disabled)" }],
    { duration: 420, easing: "ease-out" }
  )
  tint.id = "number-limit-color"

  const readout = group.querySelector('[data-slot="number-input-value"]')
  if (!readout || matchMedia("(prefers-reduced-motion: reduce)").matches) return

  for (const animation of readout.getAnimations()) {
    if (animation.id === "number-limit") animation.cancel()
  }
  const direction =
    (step === "increment" ? 1 : -1) *
    (getComputedStyle(group).direction === "rtl" ? -1 : 1)
  const feedback = readout.animate(
    [0, 5, -2, 1, 0].map((offset) => ({
      translate: `${offset * direction}px`
    })),
    { duration: 360, easing: "ease-out" }
  )
  feedback.id = "number-limit"
}

export type NumberInputProps = ComponentProps<typeof NumberInputPrimitive> & {
  /** 标签 */
  label?: ReactNode
}

export function NumberInput({ label, children, ...props }: NumberInputProps) {
  const control = (
    <NumberInputPrimitive {...props}>
      {children ?? (
        <>
          {label ? (
            <NumberInputScrubArea pixelsPerStep={4}>
              <FieldLabel>{label}</FieldLabel>
              <NumberInputScrubAreaCursor />
            </NumberInputScrubArea>
          ) : null}
          <NumberInputGroup
            onKeyDownCapture={showNumberLimit}
            onPointerDown={showPointerLimit}
          >
            <NumberInputDecrement aria-label="Decrease">
              <MinusIcon />
            </NumberInputDecrement>
            <NumberInputControl
              render={(input, state) => (
                <span data-slot="number-input-value">
                  <input {...input} />
                  <NumberReadout value={state.value} />
                </span>
              )}
            />
            <NumberInputIncrement aria-label="Increase">
              <PlusIcon />
            </NumberInputIncrement>
          </NumberInputGroup>
        </>
      )}
    </NumberInputPrimitive>
  )

  if (!label) return control

  return <Field>{control}</Field>
}

export {
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor
}
