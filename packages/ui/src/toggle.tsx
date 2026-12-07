"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
  ToggleIcon
} from "@ui-sdk/react/toggle"

import { SelectionHighlight } from "./radio-highlight"

export type ToggleProps = ComponentProps<typeof TogglePrimitive>

export function Toggle(props: ToggleProps) {
  return <TogglePrimitive {...props} />
}

export type ToggleGroupItem = {
  value: string
  label?: ReactNode
  icon?: ReactNode
  ariaLabel?: string
  disabled?: boolean
}

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 项目列表 */
  items?: ToggleGroupItem[]
}

export function ToggleGroup({ items, children, ...props }: ToggleGroupProps) {
  if (children || !items) {
    return <ToggleGroupPrimitive {...props}>{children}</ToggleGroupPrimitive>
  }

  return (
    <ToggleGroupPrimitive {...props}>
      {props.multiple ? null : <SelectionHighlight kind="toggle" />}
      {items.map((item) => (
        <Toggle
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          data-icon-only={item.icon && item.label == null ? "" : undefined}
          aria-label={
            item.ariaLabel ??
            (typeof item.label === "string" ? item.label : undefined)
          }
        >
          <span data-slot="toggle-content">
            {item.icon ? <ToggleIcon>{item.icon}</ToggleIcon> : null}
            {item.label}
          </span>
        </Toggle>
      ))}
    </ToggleGroupPrimitive>
  )
}

export { ToggleIcon }
