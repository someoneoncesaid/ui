"use client"

import type { ComponentProps, ReactNode } from "react"
import { Label as LabelPrimitive } from "@ui-sdk/react/label"

export type LabelProps = ComponentProps<typeof LabelPrimitive>

export function Label(props: LabelProps) {
  return <LabelPrimitive {...props} />
}

export { LabelPrimitive as LabelPart }
