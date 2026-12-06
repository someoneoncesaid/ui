"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Progress as ProgressPrimitive,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue
} from "@ui-sdk/react/progress"

import { CheckIcon } from "./icons"
import { ProgressCount } from "./progress-count"

export type ProgressProps = ComponentProps<typeof ProgressPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 是否显示当前值 */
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
      {showValue ? (
        <ProgressValue>
          {(state) => (
            <>
              {state.status === "complete" ? (
                <span data-slot="progress-done" aria-hidden="true">
                  <CheckIcon />
                </span>
              ) : null}
              <ProgressCount percent={state.percent} text={state.text} />
            </>
          )}
        </ProgressValue>
      ) : null}
      <ProgressTrack>
        <ProgressIndicator data-progress-motion="" />
      </ProgressTrack>
    </ProgressPrimitive>
  )
}

export { ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue }
