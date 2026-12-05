"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Radio,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
} from "@ui-sdk/react/radio"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@ui-sdk/react/field"

export type RadioOption = {
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export type RadioGroupProps = ComponentProps<typeof RadioGroupPrimitive> & {
  options?: RadioOption[]
  label?: ReactNode
  description?: ReactNode
}

export function RadioGroup({
  options,
  label,
  description,
  children,
  ...props
}: RadioGroupProps) {
  const control = (
    <RadioGroupPrimitive {...props}>
      {children ??
        options?.map((option) => (
          <label data-slot="label" key={option.value}>
            <Radio value={option.value} disabled={option.disabled}>
              <RadioIndicator keepMounted />
            </Radio>
            {option.description ? (
              <span data-slot="radio-copy">
                <strong>{option.label}</strong>
                <small>{option.description}</small>
              </span>
            ) : (
              option.label
            )}
          </label>
        ))}
    </RadioGroupPrimitive>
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

export { Radio, RadioIndicator }
