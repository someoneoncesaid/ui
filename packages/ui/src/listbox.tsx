"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Listbox as ListboxPrimitive,
  ListboxItem,
  ListboxItemIndicator,
} from "@ui-sdk/react/listbox"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@ui-sdk/react/field"
import { CheckIcon } from "./icons"

export type ListboxOption = {
  value: string
  label: ReactNode
  disabled?: boolean
}

export type ListboxProps = ComponentProps<typeof ListboxPrimitive> & {
  children?: ReactNode
  options?: ListboxOption[]
  label?: ReactNode
  description?: ReactNode
}

export function Listbox({
  options,
  label,
  description,
  children,
  ...props
}: ListboxProps) {
  const control = (
    <ListboxPrimitive {...props}>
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
