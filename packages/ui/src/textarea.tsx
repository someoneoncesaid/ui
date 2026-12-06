"use client"

import type { ComponentProps, ReactNode } from "react"
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"

export type TextareaProps = ComponentProps<typeof TextareaPrimitive> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
}

export function Textarea({
  label,
  description,
  error,
  ...props
}: TextareaProps) {
  const control = <TextareaPrimitive {...props} />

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
