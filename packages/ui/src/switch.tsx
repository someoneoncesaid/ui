"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Switch as SwitchPrimitive,
  SwitchThumb,
} from "@ui-sdk/react/switch"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"

export type SwitchProps = ComponentProps<typeof SwitchPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
}

export function Switch({
  label,
  description,
  children,
  ...props
}: SwitchProps) {
  const control = (
    <SwitchPrimitive {...props}>{children ?? <SwitchThumb />}</SwitchPrimitive>
  )

  if (!label && !description) return control

  return (
    <Field>
      <div data-slot="stack">
        {label ? <FieldLabel>{label}</FieldLabel> : null}
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </div>
      {control}
    </Field>
  )
}

export { SwitchThumb }
