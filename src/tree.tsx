"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Tree as TreePrimitive,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  type TreeItemData,
} from "@ui-sdk/react/tree"

export type { TreeItemData }

export type TreeProps = ComponentProps<typeof TreePrimitive> & {
  children?: ReactNode
  items?: TreeItemData[]
}

export function Tree({ items, children, ...props }: TreeProps) {
  if (children || !items) {
    return <TreePrimitive {...props}>{children}</TreePrimitive>
  }

  return <TreePrimitive {...props} items={items} />
}

export { TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel }
