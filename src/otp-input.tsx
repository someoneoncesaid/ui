"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  OTPInput as OTPInputPrimitive,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@ui-sdk/react/otp-input"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { MinusIcon } from "./icons"

export type OTPInputProps = ComponentProps<typeof OTPInputPrimitive> & {
  label?: ReactNode
  description?: ReactNode
  length?: number
}

export function OTPInput({
  label,
  description,
  length = 6,
  children,
  ...props
}: OTPInputProps) {
  const indexes = Array.from({ length }, (_, index) => index)
  const half = Math.ceil(length / 2)

  const control = (
    <OTPInputPrimitive {...props} maxLength={props.maxLength ?? length}>
      {children ?? (
        <>
          <OTPInputGroup>
            {indexes.slice(0, half).map((index) => (
              <OTPInputSlot key={index} index={index} />
            ))}
          </OTPInputGroup>
          <OTPInputSeparator>
            <MinusIcon />
          </OTPInputSeparator>
          <OTPInputGroup>
            {indexes.slice(half).map((index) => (
              <OTPInputSlot key={index} index={index} />
            ))}
          </OTPInputGroup>
        </>
      )}
    </OTPInputPrimitive>
  )

  if (!label && !description) return control

  return (
    <Field>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {control}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  )
}

export { OTPInputGroup, OTPInputSeparator, OTPInputSlot }
