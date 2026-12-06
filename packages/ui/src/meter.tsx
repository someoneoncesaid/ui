"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Meter as MeterPrimitive,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/react/meter"

export type MeterProps = ComponentProps<typeof MeterPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 是否显示当前值 */
  showValue?: boolean
}

export function Meter({
  label,
  showValue = true,
  children,
  ...props
}: MeterProps) {
  if (children) {
    return <MeterPrimitive {...props}>{children}</MeterPrimitive>
  }

  return (
    <MeterPrimitive {...props}>
      {label ? <MeterLabel>{label}</MeterLabel> : null}
      {showValue ? <MeterValue /> : null}
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </MeterPrimitive>
  )
}

export { MeterIndicator, MeterLabel, MeterTrack, MeterValue }
