"use client"

import type { ComponentProps } from "react"
import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator"

export type SeparatorProps = ComponentProps<typeof SeparatorPrimitive>

export function Separator(props: SeparatorProps) {
  return <SeparatorPrimitive {...props} />
}
