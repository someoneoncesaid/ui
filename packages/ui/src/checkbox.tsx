"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Checkbox as CheckboxPrimitive,
  CheckboxIndicator,
} from "@ui-sdk/react/checkbox"
import { CheckIcon } from "./icons"

export type CheckboxProps = ComponentProps<typeof CheckboxPrimitive> & {
  /** 标签 */
  label?: ReactNode
}

export function Checkbox({ label, children, ...props }: CheckboxProps) {
  const control = (
    <CheckboxPrimitive {...props}>
      {children ?? (
        <CheckboxIndicator keepMounted>
          <CheckIcon />
        </CheckboxIndicator>
      )}
    </CheckboxPrimitive>
  )

  if (!label) return control

  return (
    <label data-slot="label">
      {control}
      {label}
    </label>
  )
}

export { CheckboxIndicator }
