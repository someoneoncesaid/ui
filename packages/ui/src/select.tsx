"use client"

import type { ReactNode } from "react"
import {
  Select as SelectPrimitive,
  type SelectProps as SelectPrimitiveProps,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@ui-sdk/react/select"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "@ui-sdk/react/field"
import { CheckIcon, ChevronDownIcon } from "./icons"

export type SelectOption = {
  value: string
  label: ReactNode
  disabled?: boolean
}

export type SelectProps<Multiple extends boolean | undefined = false> =
  SelectPrimitiveProps<string, Multiple> & {
    /** 子节点 */
    children?: ReactNode
    /** 选项列表 */
    options?: SelectOption[]
    /** 标签 */
    label?: ReactNode
    /** 辅助说明 */
    description?: ReactNode
    /** 错误提示 */
    error?: ReactNode
  }

export function Select<Multiple extends boolean | undefined = false>({
  options,
  label,
  description,
  error,
  children,
  ...props
}: SelectProps<Multiple>) {
  // Object rest loses the conditional multiple/value relationship.
  const primitiveProps = props as SelectPrimitiveProps<string, Multiple>
  const control = (
    <SelectPrimitive<string, Multiple> {...primitiveProps}>
      {children ?? (
        <>
          <SelectTrigger>
            <SelectValue />
            <ChevronDownIcon />
          </SelectTrigger>
          <SelectContent>
            {options?.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
                <SelectItemIndicator>
                  <CheckIcon />
                </SelectItemIndicator>
              </SelectItem>
            ))}
          </SelectContent>
        </>
      )}
    </SelectPrimitive>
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

export {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
}
