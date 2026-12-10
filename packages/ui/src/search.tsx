"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Input as InputPrimitive,
  InputClear,
  InputGroup
} from "@ui-sdk/react/input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { CloseIcon, SearchIcon } from "./icons"
import { TextControlMessages } from "./text-control-messages"

export type SearchProps = Omit<
  ComponentProps<typeof InputPrimitive>,
  "type"
> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /**
   * 是否显示清除按钮。清除按钮始终占位，输入时浮现；
   * 隐藏后输入框占满整行。默认显示。
   */
  clearable?: boolean
}

export function Search({
  label,
  description,
  error,
  clearable = true,
  ...props
}: SearchProps) {
  const control = (
    <InputGroup data-search="">
      <span data-slot="search-icon">
        <SearchIcon />
      </span>
      <InputPrimitive {...props} type="search" />
      {clearable ? (
        <span data-slot="search-clear-slot">
          <InputClear aria-label="Clear search">
            <CloseIcon />
          </InputClear>
        </span>
      ) : null}
    </InputGroup>
  )

  if (!label && !description && !error) return control

  return (
    <Field>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {control}
      <TextControlMessages description={description} error={error} />
    </Field>
  )
}

export { Search as SearchField }
