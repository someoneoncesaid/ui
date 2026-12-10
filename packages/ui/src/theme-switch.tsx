"use client"

import { useState, type ReactNode } from "react"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  type SegmentedControlProps,
} from "./segmented-control"
import { MonitorIcon, MoonIcon, SunIcon } from "./icons"

export type ThemeSwitchValue = "light" | "dark" | "system"

type SegmentedDetails = Parameters<
  NonNullable<SegmentedControlProps["onValueChange"]>
>[1]

export type ThemeSwitchProps = Omit<
  SegmentedControlProps,
  "value" | "defaultValue" | "onValueChange" | "options" | "children"
> & {
  /** 当前外观模式；未传时组件自持状态（默认 `system`）。 */
  value?: ThemeSwitchValue | null
  /** 非受控初始模式，默认 `system`。 */
  defaultValue?: ThemeSwitchValue
  /** 模式变化回调；`system` 表示跟随系统偏好，由调用方解析为实际外观。 */
  onValueChange?: (value: ThemeSwitchValue, details: SegmentedDetails) => void
  /** 是否显示文字标签，默认显示；关闭时仅图标并以 aria-label 命名。 */
  showLabels?: boolean
  /** 三个档位的自定义标签。 */
  labels?: Partial<Record<ThemeSwitchValue, ReactNode>>
}

const MODES: {
  value: ThemeSwitchValue
  label: string
  name: string
  Icon: () => ReactNode
}[] = [
  { value: "light", label: "浅色", name: "浅色", Icon: SunIcon },
  { value: "dark", label: "深色", name: "深色", Icon: MoonIcon },
  { value: "system", label: "系统", name: "跟随系统", Icon: MonitorIcon },
]

/**
 * Appearance switch （浅色 / 深色 / 跟随系统）built on SegmentedControl.
 * The component only reports the selected mode; applying it (for example
 * to `ThemeRoot appearance`) is the caller's job.
 */
export function ThemeSwitch({
  value,
  defaultValue = "system",
  onValueChange,
  showLabels = true,
  labels,
  ...props
}: ThemeSwitchProps) {
  const [uncontrolled, setUncontrolled] = useState<ThemeSwitchValue>(defaultValue)
  const current = value === undefined ? uncontrolled : value

  const handleChange = (next: string | null, details: SegmentedDetails) => {
    if (next !== "light" && next !== "dark" && next !== "system") return
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next, details)
  }

  const shared = {
    value: current ?? null,
    onValueChange: handleChange,
    "aria-label": props["aria-label"] ?? "主题切换",
  }

  if (showLabels) {
    return (
      <SegmentedControl
        {...shared}
        data-theme-switch=""
        {...props}
        options={MODES.map(({ value: mode, label, Icon }) => ({
          value: mode,
          label: (
            <>
              <Icon />
              {labels?.[mode] ?? label}
            </>
          ),
        }))}
      />
    )
  }

  return (
    <SegmentedControl
      {...shared}
      data-theme-switch=""
      data-icon-only=""
      {...props}
    >
      <SegmentedControlIndicator />
      {MODES.map(({ value: mode, name, Icon }) => (
        <SegmentedControlItem
          key={mode}
          value={mode}
          aria-label={name}
          title={name}
        >
          <Icon />
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}
