"use client"

import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"
import {
  Command as CommandPrimitive,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandSeparator,
  CommandShortcut as CommandShortcutPrimitive,
  type CommandData
} from "@ui-sdk/react/command"
import { SearchIcon } from "./icons"
import { TriggerMenuHighlight } from "./trigger-menu-highlight"
import { SuggestionHeight } from "./suggestion-height"

function CommandRowContent({
  value,
  shortcut
}: {
  value: string
  shortcut?: string
}) {
  const reduced = useReducedMotion()

  const row = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const content = row.current
    const list = content?.closest<HTMLElement>('[data-slot="command-list"]')
    if (!content || !list) return
    const sameValue = `[data-command-value="${CSS.escape(value)}"]`
    const exits = `[data-command-exit]${sameValue}`
    const clearExits = () => {
      for (const copy of list.querySelectorAll(exits)) {
        for (const animation of copy.getAnimations()) animation.cancel()
        copy.remove()
      }
    }
    clearExits()
    if (reduced) return

    return () => {
      if (!list.isConnected || !content.checkVisibility()) return
      const bounds = content.getBoundingClientRect()
      const viewport = list.getBoundingClientRect()
      if (bounds.bottom <= viewport.top || bounds.top >= viewport.bottom) return
      const scaleX = viewport.width / list.offsetWidth
      const scaleY = viewport.height / list.offsetHeight
      if (!scaleX || !scaleY) return

      const copy = content.cloneNode(true) as HTMLElement
      copy.dataset.commandExit = ""
      copy.setAttribute("aria-hidden", "true")
      copy.inert = true
      for (const node of copy.querySelectorAll("[id]")) node.removeAttribute("id")
      Object.assign(copy.style, {
        position: "absolute",
        top: `${(bounds.top - viewport.top) / scaleY + list.scrollTop - list.clientTop}px`,
        left: `${(bounds.left - viewport.left) / scaleX + list.scrollLeft - list.clientLeft}px`,
        width: `${bounds.width / scaleX}px`,
        height: `${bounds.height / scaleY}px`,
        transform: "none",
        pointerEvents: "none"
      })

      queueMicrotask(() => {
        if (
          !list.isConnected ||
          list.querySelector(`${sameValue}:not([data-command-exit])`) ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return
        clearExits()
        list.append(copy)
        const exit = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 120,
          easing: "cubic-bezier(.22,1,.36,1)"
        })
        exit.onfinish = () => copy.remove()
        exit.oncancel = () => copy.remove()
      })
    }
  }, [reduced, value])

  return (
    <motion.span
      ref={row}
      data-slot="command-row-content"
      data-command-value={value}
      layout={reduced ? false : "position"}
      initial={false}
      transition={{ layout: { type: "spring", visualDuration: 0.4, bounce: 0 } }}
    >
      <CommandItemText />
      {shortcut ? <CommandShortcut /> : null}
    </motion.span>
  )
}

function CommandRows({ items }: { items: CommandData }) {
  return items.map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <CommandItem key={entry} value={entry}>
          <CommandRowContent value={entry} />
        </CommandItem>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <CommandSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <CommandGroup key={`group-${entry.label ?? index}`}>
          {entry.label ? <CommandGroupLabel>{entry.label}</CommandGroupLabel> : null}
          <CommandRows items={entry.items} />
        </CommandGroup>
      )
    }
    return (
      <CommandItem
        key={entry.value}
        value={entry.value}
        label={entry.label}
        keywords={entry.keywords}
        disabled={entry.disabled}
        shortcut={entry.shortcut}
      >
        <CommandRowContent value={entry.value} shortcut={entry.shortcut} />
      </CommandItem>
    )
  })
}

export type { CommandData }

export type CommandProps = ComponentProps<typeof CommandPrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 标签 */
  label?: string
  /** 占位文案 */
  placeholder?: string
  /** 空状态文案 */
  emptyMessage?: ReactNode
}

export function Command({
  label = "Search commands",
  placeholder = "Type a command or search…",
  emptyMessage,
  children,
  ...props
}: CommandProps) {
  if (children) {
    return <CommandPrimitive {...props}>{children}</CommandPrimitive>
  }

  return (
    <CommandPrimitive {...props}>
      <div data-slot="row">
        <SearchIcon />
        <CommandInput aria-label={label} placeholder={placeholder} />
      </div>
      <SuggestionHeight slot="command-results-frame">
        <div data-slot="command-results">
          <TriggerMenuHighlight
            listSlot="command-list"
            itemSlot="command-item"
            highlightSlot="command-highlight"
          />
          <CommandEmpty>
            {({ empty, query }) => {
              if (!empty) return null
              if (emptyMessage !== undefined) return emptyMessage
              const text = query.trim()
              return (
                <div data-slot="command-empty-copy">
                  <span data-slot="command-empty-icon" aria-hidden="true">
                    <SearchIcon />
                  </span>
                  <strong>
                    {text ? `No results for “${text}”` : "No results found."}
                  </strong>
                  {text ? (
                    <small>Try a different word or clear the search.</small>
                  ) : null}
                </div>
              )
            }}
          </CommandEmpty>
          <CommandList>
            {({ items }) => (
              <LayoutGroup>
                <CommandRows items={items} />
              </LayoutGroup>
            )}
          </CommandList>
        </div>
      </SuggestionHeight>
    </CommandPrimitive>
  )
}

export function CommandShortcut({
  children = ({ text }) =>
    text
      .replace(/[\u2066\u2069]/g, "")
      .split(/(?<=[⌘⌃⌥⇧])|\+(?=.)/)
      .filter(Boolean)
      .map((key, index) => <kbd key={index}>{key}</kbd>),
  ...props
}: ComponentProps<typeof CommandShortcutPrimitive>) {
  return (
    <CommandShortcutPrimitive dir="ltr" {...props}>
      {children}
    </CommandShortcutPrimitive>
  )
}

export { CommandEmpty, CommandInput, CommandList }
