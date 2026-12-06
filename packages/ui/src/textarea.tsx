"use client"

import type { ComponentProps, ReactNode } from "react"
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { TextControlMessages } from "./text-control-messages"

export type TextareaProps = ComponentProps<typeof TextareaPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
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
      <TextControlMessages description={description} error={error} />
    </Field>
  )
}
