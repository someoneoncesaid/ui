"use client"

import { useId, type ComponentProps, type ReactNode } from "react"
import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl,
  PasswordInputToggle
} from "@ui-sdk/react/password-input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { TextControlMessages } from "./text-control-messages"

function PasswordToggleGlyph() {
  const maskId = useId()
  const slash = "M1.5 1.5 L14.5 14.5"

  return (
    <svg
      data-slot="password-toggle-glyph"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <mask
        id={maskId}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <rect width="16" height="16" fill="white" stroke="none" />
        <path
          data-slash=""
          d={slash}
          pathLength="1"
          stroke="black"
          strokeWidth="3.5"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path d="M1.75 8 C3.5 5 5.5 3.75 8 3.75 C10.5 3.75 12.5 5 14.25 8 C12.5 11 10.5 12.25 8 12.25 C5.5 12.25 3.5 11 1.75 8 Z" />
        <circle cx="8" cy="8" r="1.75" />
      </g>
      <path data-slash="" d={slash} pathLength="1" />
    </svg>
  )
}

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
            <PasswordToggleGlyph />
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
