"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Combobox as ComboboxPrimitive,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@ui-sdk/react/combobox"
import { ChevronDownIcon } from "./icons"

export type ComboboxProps = ComponentProps<typeof ComboboxPrimitive> & {
  children?: ReactNode
  label?: ReactNode
  placeholder?: string
  emptyMessage?: ReactNode
  triggerLabel?: string
}

export function Combobox({
  label,
  placeholder,
  emptyMessage = "No results found.",
  triggerLabel = "Show options",
  children,
  ...props
}: ComboboxProps) {
  if (children) {
    return <ComboboxPrimitive {...props}>{children}</ComboboxPrimitive>
  }

  return (
    <ComboboxPrimitive {...props}>
      <div data-slot="stack">
        {label ? <ComboboxLabel>{label}</ComboboxLabel> : null}
        <div data-slot="row">
          <ComboboxInput placeholder={placeholder} />
          <ComboboxTrigger aria-label={triggerLabel}>
            <ChevronDownIcon />
          </ComboboxTrigger>
        </div>
      </div>
      <ComboboxContent>
        <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
        <ComboboxList />
      </ComboboxContent>
    </ComboboxPrimitive>
  )
}

export {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
}
