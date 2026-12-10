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
  /** 子节点 */
  children?: ReactNode
  /** 标签 */
  label?: ReactNode
  /** 占位文案 */
  placeholder?: string
  /** 空状态文案 */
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
      <AutocompleteContent sideOffset={8}>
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
