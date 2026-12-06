"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Input as InputPrimitive,
  InputClear,
  InputGroup,
} from "@ui-sdk/react/input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { CloseIcon } from "./icons"

export type InputProps = ComponentProps<typeof InputPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /** 前缀内容 */
  prefix?: ReactNode
  /** 是否显示清除按钮 */
  clearable?: boolean
}

export function Input({
  label,
  description,
  error,
  prefix,
  clearable,
  ...props
}: InputProps) {
  const input = <InputPrimitive {...props} />
  const control =
    prefix !== undefined || clearable ? (
      <InputGroup>
        {prefix !== undefined ? <span>{prefix}</span> : null}
        {input}
        {clearable ? (
          <InputClear aria-label="Clear">
            <CloseIcon />
          </InputClear>
        ) : null}
      </InputGroup>
    ) : (
      input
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

export { InputClear, InputGroup }
