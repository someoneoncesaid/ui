"use client"

import type { ComponentProps } from "react"
import { Menubar as MenubarPrimitive } from "@ui-sdk/react/menubar"
import {
  Menu,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/react/menu"

export type MenubarMenu = {
  label: string
  items: MenuData
  onAction?: (value: string) => void
}

export type MenubarProps = ComponentProps<typeof MenubarPrimitive> & {
  /** 菜单列表 */
  menus?: MenubarMenu[]
}

export function Menubar({ menus, children, ...props }: MenubarProps) {
  if (children || !menus) {
    return <MenubarPrimitive {...props}>{children}</MenubarPrimitive>
  }

  return (
    <MenubarPrimitive {...props}>
      {menus.map((menu) => (
        <Menu key={menu.label} items={menu.items} onAction={menu.onAction}>
          <MenuTrigger>{menu.label}</MenuTrigger>
          <MenuContent>
            <MenuItems items={menu.items} />
          </MenuContent>
        </Menu>
      ))}
    </MenubarPrimitive>
  )
}
