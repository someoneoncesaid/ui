"use client"

import { useRef, useState, type ReactNode } from "react"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  type SegmentedControlProps,
} from "./segmented-control"
import { MonitorIcon, MoonIcon, SunIcon } from "./icons"

export type ThemeSwitchValue = "light" | "dark" | "system"

/** Page-transition style used when `revealOnChange` runs a view transition. */
export type ThemeSwitchVariant = "reveal" | "eclipse" | "split" | "rise"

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
  /**
   * 是否用圆形扩散过渡包裹变化回调（点击点为圆心）；不支持 View
   * Transitions 或减少动态效果时直接回调。默认关闭。
   */
  revealOnChange?: boolean
  /**
   * 页面过渡样式（仅 `revealOnChange` 时生效）：`reveal` 从按钮中心扩散、
   * `eclipse` 横扫过页、`split` 从中央细缝展开、`rise` 自底部升起。
   * 同时决定深色档图标的微移方向。默认 `reveal`。
   */
  variant?: ThemeSwitchVariant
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
  revealOnChange = false,
  variant = "reveal",
  showLabels = true,
  labels,
  ...props
}: ThemeSwitchProps) {
  const [uncontrolled, setUncontrolled] = useState<ThemeSwitchValue>(defaultValue)
  const current = value === undefined ? uncontrolled : value
  const clickOrigin = useRef<{ x: number; y: number } | null>(null)
  const transitioning = useRef(false)

  const handleChange = (next: string | null, details: SegmentedDetails) => {
    if (next !== "light" && next !== "dark" && next !== "system") return
    const applyChange = () => {
      if (value === undefined) setUncontrolled(next)
      onValueChange?.(next, details)
    }
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => {
        finished: Promise<void>;
      };
    }
    const origin = clickOrigin.current
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (!revealOnChange || reduced || !origin || transitioning.current) {
      applyChange()
      return
    }
    if (!doc.startViewTransition) {
      // Fallback for browsers without the View Transitions API: flip
      // first, then reveal the already-flipped page through an
      // expanding clip on the root element.
      const radius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x + 200),
        Math.max(origin.y, window.innerHeight - origin.y + 200)
      )
      const keyframes =
        variant === "eclipse"
          ? [
              { clipPath: `circle(38% at -12% ${origin.y}px)` },
              { clipPath: `circle(165% at 112% ${origin.y}px)` },
            ]
          : variant === "split"
            ? [
                { clipPath: "inset(0 50% 0 50%)" },
                { clipPath: "inset(0 0 0 0)" },
              ]
            : variant === "rise"
              ? [
                  { clipPath: "inset(100% 0 0 0)" },
                  { clipPath: "inset(0 0 0 0)" },
                ]
              : [
                  { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
                  {
                    clipPath: `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
                  },
                ]
      transitioning.current = true
      applyChange()
      const animation = document.documentElement.animate(keyframes, {
        duration: variant === "eclipse" ? 700 : 600,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      })
      animation.finished.then(
        () => {
          transitioning.current = false
        },
        () => {
          transitioning.current = false
        }
      )
      return
    }
    transitioning.current = true
    const rootEl = document.documentElement
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x + 200),
      Math.max(origin.y, window.innerHeight - origin.y + 200)
    )
    rootEl.style.setProperty("--ts-vt-x", `${origin.x}px`)
    rootEl.style.setProperty("--ts-vt-y", `${origin.y}px`)
    rootEl.style.setProperty("--ts-vt-r", `${radius}px`)
    rootEl.dataset.themeSwitching = ""
    rootEl.dataset.tsVariant = variant
    const cleanup = () => {
      transitioning.current = false
      delete rootEl.dataset.themeSwitching
      delete rootEl.dataset.tsVariant
      rootEl.style.removeProperty("--ts-vt-x")
      rootEl.style.removeProperty("--ts-vt-y")
      rootEl.style.removeProperty("--ts-vt-r")
    }
    const transition = doc.startViewTransition(applyChange)
    transition.finished.then(cleanup, cleanup)
  }

  const shared = {
    value: current ?? null,
    onValueChange: handleChange,
    "aria-label": props["aria-label"] ?? "主题切换",
  }

  const captureOrigin = (event: React.MouseEvent) => {
    clickOrigin.current = { x: event.clientX, y: event.clientY }
  }

  if (showLabels) {
    return (
      <div onClickCapture={captureOrigin} style={{ display: "contents" }}>
        <SegmentedControl
          {...shared}
          data-theme-switch=""
          data-variant={variant}
          data-current-value={current ?? ""}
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
      </div>
    )
  }

  return (
    <div onClickCapture={captureOrigin} style={{ display: "contents" }}>
      <SegmentedControl
        {...shared}
        data-theme-switch=""
        data-icon-only=""
        data-variant={variant}
        data-current-value={current ?? ""}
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
    </div>
  )
}
