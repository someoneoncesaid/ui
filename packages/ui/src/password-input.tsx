"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl,
  PasswordInputToggle
} from "@ui-sdk/react/password-input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { TextControlMessages } from "./text-control-messages"
import { EyeIcon, EyeOffIcon } from "./icons"

export type PasswordInputProps = ComponentProps<
  typeof PasswordInputPrimitive
> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
}

export function PasswordInput({
  label,
  description,
  error,
  children,
  ...props
}: PasswordInputProps) {
  const control = (
    <PasswordInputPrimitive {...props}>
      {children ?? (
        <>
          <PasswordInputControl />
          <PasswordInputToggle aria-label="Show password">
            <span data-slot="password-toggle-glyph">
              <EyeIcon />
              <EyeOffIcon />
            </span>
          </PasswordInputToggle>
        </>
      )}
    </PasswordInputPrimitive>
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

export { PasswordInputControl, PasswordInputToggle }
