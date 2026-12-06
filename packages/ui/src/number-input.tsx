"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  NumberInput as NumberInputPrimitive,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "@ui-sdk/react/number-input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { MinusIcon, PlusIcon } from "./icons"

export type NumberInputProps = ComponentProps<typeof NumberInputPrimitive> & {
  label?: ReactNode
}

export function NumberInput({
  label,
  children,
  ...props
}: NumberInputProps) {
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
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Decrease">
              <MinusIcon />
            </NumberInputDecrement>
            <NumberInputControl />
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
  NumberInputScrubAreaCursor,
}
