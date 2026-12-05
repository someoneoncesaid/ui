"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Command as CommandPrimitive,
  CommandEmpty,
  CommandInput,
  CommandList,
  type CommandData,
} from "@ui-sdk/react/command"
import { SearchIcon } from "./icons"

export type { CommandData }

export type CommandProps = ComponentProps<typeof CommandPrimitive> & {
  children?: ReactNode
  label?: string
  placeholder?: string
  emptyMessage?: ReactNode
}

export function Command({
  label = "Search commands",
  placeholder = "Type a command or search…",
  emptyMessage = "No results found.",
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
      <CommandEmpty>{emptyMessage}</CommandEmpty>
      <CommandList />
    </CommandPrimitive>
  )
}

export { CommandEmpty, CommandInput, CommandList }
