"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { EyeIcon, EyeOffIcon } from "./icons"

export type PasswordInputProps = ComponentProps<
  typeof PasswordInputPrimitive
> & {
  label?: ReactNode
  description?: ReactNode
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
            {(state) => (state.visible ? <EyeOffIcon /> : <EyeIcon />)}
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
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}

export { PasswordInputControl, PasswordInputToggle }
