"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Menu as MenuPrimitive,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/react/menu"

export type { MenuData }

export type MenuProps = ComponentProps<typeof MenuPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
}

export function Menu({ trigger, children, ...props }: MenuProps) {
  if (children) {
    return <MenuPrimitive {...props}>{children}</MenuPrimitive>
  }

  return (
    <MenuPrimitive {...props}>
      {trigger !== undefined ? <MenuTrigger>{trigger}</MenuTrigger> : null}
      <MenuContent>
        {props.items ? <MenuItems items={props.items} /> : null}
      </MenuContent>
    </MenuPrimitive>
  )
}

export { MenuContent, MenuItems, MenuTrigger }
