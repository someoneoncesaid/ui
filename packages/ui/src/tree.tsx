"use client"

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode
} from "react"
import {
  Tree as TreePrimitive,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemCheckbox,
  TreeItemLabel,
  type TreeItemData
} from "@ui-sdk/react/tree"

import { ChevronRightIcon, FileIcon, FolderIcon } from "./icons"

export type { TreeItemData }

export type TreeProps = ComponentProps<typeof TreePrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 项目列表 */
  items?: TreeItemData[]
}

function TreeSelection() {
  const mark = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const indicator = mark.current!
    const tree = indicator.parentElement!
    const observed = new Set<Element>()
    const measure = (instant = false) => {
      const selected = tree.querySelector<HTMLElement>(
        '[data-slot="tree-label"][data-selected], [data-slot="tree-label"][data-current]'
      )
      if (
        !selected ||
        !selected.checkVisibility() ||
        selected.closest('[data-slot="tree-group"][data-closed]')
      ) {
        tree.removeAttribute("data-tree-selection-ready")
        return
      }
      const box = selected.getBoundingClientRect()
      for (
        let ancestor = selected.parentElement;
        ancestor && ancestor !== tree;
        ancestor = ancestor.parentElement
      ) {
        if (ancestor.dataset.slot !== "tree-group") continue
        const clip = ancestor.getBoundingClientRect()
        if (box.top < clip.top - 1 || box.bottom > clip.bottom + 1) {
          tree.removeAttribute("data-tree-selection-ready")
          return
        }
      }
      const container = tree.getBoundingClientRect()
      const glide = !instant && tree.hasAttribute("data-tree-selection-ready")
      indicator.style.transitionDuration = glide ? "420ms" : "0ms"
      indicator.style.left = `${box.left - container.left - tree.clientLeft + tree.scrollLeft}px`
      indicator.style.top = `${box.top - container.top - tree.clientTop + tree.scrollTop}px`
      indicator.style.width = `${box.width}px`
      indicator.style.height = `${box.height}px`
      tree.setAttribute("data-tree-selection-ready", "")
    }
    const resize = new ResizeObserver(() => measure(true))
    const update = () => {
      const targets = new Set<Element>([
        tree,
        ...tree.querySelectorAll('[data-slot="tree-group"]')
      ])
      for (const target of observed) {
        if (!targets.has(target)) {
          resize.unobserve(target)
          observed.delete(target)
        }
      }
      for (const target of targets) {
        if (!observed.has(target)) {
          resize.observe(target)
          observed.add(target)
        }
      }
      measure()
    }
    const selection = new MutationObserver(update)
    selection.observe(tree, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "data-selected",
        "data-current",
        "data-open",
        "data-closed",
        "dir"
      ]
    })
    update()
    return () => {
      resize.disconnect()
      selection.disconnect()
      tree.removeAttribute("data-tree-selection-ready")
    }
  }, [])

  return <span ref={mark} data-slot="tree-selection" aria-hidden="true" />
}

function TreeRows({
  items,
  checkable
}: {
  items: TreeItemData[]
  checkable?: boolean
}) {
  return items.map((item, index) => (
    <TreeItem
      key={item.value}
      value={item.value}
      branch={item.children !== undefined}
      disabled={item.disabled}
    >
      <TreeItemLabel
        render={item.href ? <a href={item.href} /> : undefined}
        style={
          { "--tree-row-delay": `${Math.min(index, 7) * 35}ms` } as CSSProperties
        }
      >
        {item.children ? (
          <TreeItemIndicator>
            <ChevronRightIcon />
          </TreeItemIndicator>
        ) : null}
        {checkable ? <TreeItemCheckbox /> : null}
        {item.children ? (
          <FolderIcon data-slot="tree-file-icon" data-kind="folder" />
        ) : (
          <FileIcon
            data-slot="tree-file-icon"
            data-kind={item.value.split(".").pop()}
          />
        )}
        <span>{item.label}</span>
      </TreeItemLabel>
      {item.children ? (
        <TreeGroup data-staggered="">
          <TreeRows items={item.children} checkable={checkable} />
        </TreeGroup>
      ) : null}
    </TreeItem>
  ))
}

export function Tree({ items, children, ...props }: TreeProps) {
  if (children || !items) {
    return <TreePrimitive {...props}>{children}</TreePrimitive>
  }

  return (
    <TreePrimitive {...props} items={items}>
      {props.mode !== "multiple" ? <TreeSelection /> : null}
      <TreeRows items={items} checkable={props.checkable} />
    </TreePrimitive>
  )
}

export { TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel }
