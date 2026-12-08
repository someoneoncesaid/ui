"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  NavigationMenuIndicator,
  NavigationMenuList as NavigationMenuListPrimitive
} from "@ui-sdk/react/navigation-menu"

type NavigationMenuListProps = Omit<
  ComponentProps<typeof NavigationMenuListPrimitive>,
  "children"
> & {
  /** 本组件会额外插入 indicator，因此只支持普通 children，不支持 render 函数。 */
  children?: ReactNode
}

export function NavigationMenuList({
  children,
  ...props
}: NavigationMenuListProps) {
  return (
    <NavigationMenuListPrimitive {...props}>
      <NavigationMenuIndicator followHover render={<li role="presentation" />} />
      {children}
    </NavigationMenuListPrimitive>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu"
