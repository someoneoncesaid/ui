"use client"

import type { ComponentProps } from "react"
import {
  NavigationMenuIndicator,
  NavigationMenuList as NavigationMenuListPrimitive
} from "@ui-sdk/react/navigation-menu"

export function NavigationMenuList({
  children,
  ...props
}: ComponentProps<typeof NavigationMenuListPrimitive>) {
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
