"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Progress as ProgressPrimitive,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/react/progress"

export type ProgressProps = ComponentProps<typeof ProgressPrimitive> & {
  label?: ReactNode
  showValue?: boolean
}

export function Progress({
  label,
  showValue = true,
  children,
  ...props
}: ProgressProps) {
  if (children) {
    return <ProgressPrimitive {...props}>{children}</ProgressPrimitive>
  }

  return (
    <ProgressPrimitive {...props}>
      {label ? <ProgressLabel>{label}</ProgressLabel> : null}
      {showValue ? <ProgressValue /> : null}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive>
  )
}

export {
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
}
