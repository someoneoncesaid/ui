"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Autocomplete as AutocompletePrimitive,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteLabel,
  AutocompleteList
} from "@ui-sdk/react/autocomplete"

import { SuggestionHeight } from "./suggestion-height"

export type AutocompleteProps = ComponentProps<typeof AutocompletePrimitive> & {
  children?: ReactNode
  label?: ReactNode
  placeholder?: string
  emptyMessage?: ReactNode
}

export function Autocomplete({
  label,
  placeholder,
  emptyMessage = "No results found.",
  children,
  ...props
}: AutocompleteProps) {
  if (children) {
    return <AutocompletePrimitive {...props}>{children}</AutocompletePrimitive>
  }

  return (
    <AutocompletePrimitive {...props}>
      <div data-slot="stack">
        {label ? <AutocompleteLabel>{label}</AutocompleteLabel> : null}
        <AutocompleteInput placeholder={placeholder} />
      </div>
      <AutocompleteContent>
        <SuggestionHeight>
          <AutocompleteEmpty>{emptyMessage}</AutocompleteEmpty>
          <AutocompleteList />
        </SuggestionHeight>
      </AutocompleteContent>
    </AutocompletePrimitive>
  )
}

export {
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteLabel,
  AutocompleteList
}
