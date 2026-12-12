"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Radio,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator
} from "@ui-sdk/react/radio"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"

import { SelectionHighlight } from "./radio-highlight"

export type RadioOption = {
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export type RadioGroupProps = ComponentProps<typeof RadioGroupPrimitive> & {
  "data-variant"?: string
  /** 选项列表 */
  options?: RadioOption[]
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
}

export function RadioGroup({
  options,
  label,
  description,
  children,
  "data-variant": variant,
  ...props
}: RadioGroupProps) {
  const content: RadioGroupProps["children"] =
    variant === "cards" && children != null
      ? (state) => (
          <>
            <SelectionHighlight kind="radio-card" />
            {typeof children === "function" ? children(state) : children}
          </>
        )
      : children

  const control = (
    <RadioGroupPrimitive {...props} data-variant={variant}>
      {content ?? (
        <>
          {variant === "borderless" ? null : <SelectionHighlight />}
          {options?.map((option) => (
            <label data-slot="label" data-radio-option="" key={option.value}>
              <Radio value={option.value} disabled={option.disabled}>
                <RadioIndicator keepMounted />
              </Radio>
              {option.description ? (
                <span data-slot="radio-copy">
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
              ) : (
                <span data-slot="radio-copy">{option.label}</span>
              )}
            </label>
          ))}
        </>
      )}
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
