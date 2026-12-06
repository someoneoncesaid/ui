"use client"

import type { ReactNode } from "react"
import {
  Combobox as ComboboxPrimitive,
  type ComboboxProps as ComboboxPrimitiveProps,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger
} from "@ui-sdk/react/combobox"
import { ChevronDownIcon } from "./icons"
import { SuggestionHeight } from "./suggestion-height"

export type ComboboxProps<Multiple extends boolean | undefined = false> =
  ComboboxPrimitiveProps<string, Multiple> & {
    /** 子节点 */
    children?: ReactNode
    /** 标签 */
    label?: ReactNode
    /** 占位文案 */
    placeholder?: string
    /** 空状态文案 */
    emptyMessage?: ReactNode
    /** 触发器标签 */
    triggerLabel?: string
  }

export function Combobox<Multiple extends boolean | undefined = false>({
  label,
  placeholder,
  emptyMessage = "No results found.",
  triggerLabel = "Show options",
  children,
  ...props
}: ComboboxProps<Multiple>) {
  // Object rest loses the conditional multiple/value relationship.
  const primitiveProps = props as ComboboxPrimitiveProps<string, Multiple>
  if (children) {
    return (
      <ComboboxPrimitive<string, Multiple> {...primitiveProps}>
        {children}
      </ComboboxPrimitive>
    )
  }

  return (
    <ComboboxPrimitive<string, Multiple> {...primitiveProps}>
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
        <SuggestionHeight slot="combobox-results-frame">
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList />
        </SuggestionHeight>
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
  ComboboxTrigger
}
