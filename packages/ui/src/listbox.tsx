"use client"

import type { ReactNode } from "react"
import {
  Listbox as ListboxPrimitive,
  type ListboxProps as ListboxPrimitiveProps,
  ListboxItem,
  ListboxItemIndicator
} from "@ui-sdk/react/listbox"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { CheckIcon } from "./icons"

export type ListboxOption = {
  value: string
  label: ReactNode
  disabled?: boolean
}

export type ListboxProps<Multiple extends boolean | undefined = false> =
  ListboxPrimitiveProps<string, Multiple> & {
    /** 子节点 */
    children?: ReactNode
    /** 选项列表 */
    options?: ListboxOption[]
    /** 标签 */
    label?: ReactNode
    /** 辅助说明 */
    description?: ReactNode
  }

export function Listbox<Multiple extends boolean | undefined = false>({
  options,
  label,
  description,
  children,
  ...props
}: ListboxProps<Multiple>) {
  // Object rest loses the conditional multiple/value relationship.
  const primitiveProps = props as ListboxPrimitiveProps<string, Multiple>
  const control = (
    <ListboxPrimitive<string, Multiple> {...primitiveProps}>
      {children ??
        options?.map((option) => (
          <ListboxItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
            <ListboxItemIndicator>
              <CheckIcon />
            </ListboxItemIndicator>
          </ListboxItem>
        ))}
    </ListboxPrimitive>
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

export { ListboxItem, ListboxItemIndicator }
