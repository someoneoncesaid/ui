"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  TriggerMenu as TriggerMenuPrimitive,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus
} from "@ui-sdk/react/trigger-menu"
import { Field, FieldControl, FieldLabel } from "@ui-sdk/react/field"

import { TriggerMenuHighlight } from "./trigger-menu-highlight"

export type TriggerMenuProps = ComponentProps<typeof TriggerMenuPrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 标签 */
  label?: ReactNode
  /** 占位文案 */
  placeholder?: string
}

export function TriggerMenu({
  label,
  placeholder,
  children,
  ...props
}: TriggerMenuProps) {
  if (children) {
    return <TriggerMenuPrimitive {...props}>{children}</TriggerMenuPrimitive>
  }

  return (
    <TriggerMenuPrimitive {...props}>
      <Field>
        {label ? <FieldLabel>{label}</FieldLabel> : null}
        <FieldControl render={<TriggerMenuInput placeholder={placeholder} />} />
      </Field>
      <TriggerMenuContent>
        <TriggerMenuHighlight />
        <TriggerMenuList />
      </TriggerMenuContent>
    </TriggerMenuPrimitive>
  )
}

export {
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus
}
export type { TriggerMenuDataItem } from "@ui-sdk/react/trigger-menu"
