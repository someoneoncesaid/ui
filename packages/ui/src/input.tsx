"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Input as InputPrimitive,
  InputClear,
  InputGroup
} from "@ui-sdk/react/input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { CloseIcon } from "./icons"
import { TextControlMessages } from "./text-control-messages"

export type InputProps = Omit<
  ComponentProps<typeof InputPrimitive>,
  "size"
> & {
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
  /** 控件尺寸，默认 md（44px）；sm 为 36px，lg 为 50px。 */
  size?: "sm" | "md" | "lg"
}

export function Input({
  label,
  description,
  error,
  prefix,
  clearable,
  size,
  ...props
}: InputProps) {
  const sizeProps =
    size && size !== "md" ? { "data-size": size } : {}
  const input = <InputPrimitive {...sizeProps} {...props} />
  const control =
    prefix !== undefined || clearable ? (
      <InputGroup {...sizeProps}>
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
      <TextControlMessages description={description} error={error} />
    </Field>
  )
}

export { InputClear, InputGroup }
