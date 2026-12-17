"use client"

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode
} from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  type TargetAndTransition,
  type Transition
} from "motion/react"
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "./tooltip"

export type FloatingButtonGroupVariant = "muted" | "floating"
export type FloatingButtonGroupSize = "sm" | "md"
export type FloatingButtonGroupOrientation = "horizontal" | "vertical"

export interface FloatingButtonGroupAction {
  type?: "action"
  /** 稳定标识，也传给 onAction。 */
  id: string
  /** 可见文案；只显示图标时作为无障碍名称和提示文案。 */
  label: string
  icon?: ReactNode
  /** 只显示图标，把文案移到提示中；覆盖分组上的 iconOnly。 */
  iconOnly?: boolean
  onSelect?: () => void
  disabled?: boolean
  /** 开启状态的开关项（例如“选择工具”），设置 aria-pressed 并保持一层安静的底色。 */
  pressed?: boolean
  /** 提示里的快捷键，例如 "mod+z"；组件本身不绑定按键。 */
  shortcut?: string
  /** 这项可能切换到的其他文案，例如 ["已复制"]；按钮始终保留最宽文案的宽度。 */
  reserveLabels?: readonly string[]
}

export interface FloatingButtonGroupSeparator {
  type: "separator"
  id?: string
}

export interface FloatingButtonGroupContent {
  type: "content"
  id?: string
  /** 自定义控件，例如画布背景 Select；它会作为托盘内的一个直接子项排布。 */
  content: ReactNode
}

export type FloatingButtonGroupItem =
  | FloatingButtonGroupAction
  | FloatingButtonGroupSeparator
  | FloatingButtonGroupContent

export interface FloatingButtonGroupProps {
  items: readonly FloatingButtonGroupItem[]
  /** 工具条的无障碍名称，例如 "画布工具"。 */
  label: string
  /** muted 安静地落在页面上；floating 使用浮层阴影与 raised 表面，适合覆盖在内容上的选择工具条。 */
  variant?: FloatingButtonGroupVariant
  size?: FloatingButtonGroupSize
  orientation?: FloatingButtonGroupOrientation
  /** 所有项只显示图标，文案移入提示；单独设置 iconOnly 的项优先。 */
  iconOnly?: boolean
  /** 提示所在方向，横向默认 top，纵向默认 right。 */
  tooltipSide?: "top" | "bottom" | "left" | "right"
  /** 项自身的 onSelect 之后调用，参数为项 id。 */
  onAction?: (id: string) => void
  className?: string
  style?: CSSProperties
}

const isAction = (item: FloatingButtonGroupItem): item is FloatingButtonGroupAction =>
  item.type !== "separator" && item.type !== "content"

const STANDARD_EASE = [0.22, 1, 0.36, 1] as const
const ENTER_EASE = [0.16, 1, 0.3, 1] as const
const MORPH_SPRING: Transition = { type: "spring", visualDuration: 0.4, bounce: 0 }
const SNAPPY_SPRING: Transition = { type: "spring", visualDuration: 0.3, bounce: 0 }
const DURATION = { instant: 0.12, fast: 0.16, standard: 0.24 }

const rest: TargetAndTransition = { opacity: 1, y: 0, filter: "blur(0px)" }
const textIn: TargetAndTransition = { opacity: 0, y: 4, filter: "blur(2px)" }
const textOut: TargetAndTransition = {
  opacity: 0,
  y: -3,
  filter: "blur(2px)",
  transition: { duration: DURATION.fast, ease: STANDARD_EASE }
}
const fadeIn: TargetAndTransition = { opacity: 0 }
const fadeOut: TargetAndTransition = {
  opacity: 0,
  transition: { duration: DURATION.instant }
}

function Phase({ children, reduced }: { children: ReactNode; reduced: boolean }) {
  const present = useIsPresent()
  return (
    <motion.span
      data-slot="floating-button-group-phase"
      aria-hidden={present ? undefined : true}
      initial={reduced ? fadeIn : textIn}
      animate={rest}
      exit={reduced ? fadeOut : textOut}
      transition={{
        duration: reduced ? DURATION.instant : DURATION.standard,
        ease: ENTER_EASE
      }}
    >
      {children}
    </motion.span>
  )
}

/**
 * 图标与文案。所有可能显示的文案都在同一个网格单元里不可见地占位，按钮始终保持最宽文案的宽度，
 * 切换文案时原地交叉淡入，不会推动相邻按钮或托盘。
 */
function ItemBody({
  label,
  icon,
  iconOnly,
  reserve,
  reduced
}: {
  label: string
  icon?: ReactNode
  iconOnly: boolean
  reserve: readonly string[]
  reduced: boolean
}) {
  const ghosts = iconOnly ? [] : Array.from(new Set([label, ...reserve]))
  return (
    <span data-slot="floating-button-group-slot">
      {ghosts.map(text => (
        <span
          key={text}
          data-slot="floating-button-group-ghost"
          aria-hidden="true"
        >
          {icon ? <span data-slot="floating-button-group-icon-space" /> : null}
          <span data-slot="floating-button-group-text">{text}</span>
        </span>
      ))}
      <AnimatePresence initial={false}>
        <Phase key={label} reduced={reduced}>
          {icon ? (
            <span data-slot="floating-button-group-icon" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          {iconOnly ? null : (
            <span data-slot="floating-button-group-text">{label}</span>
          )}
        </Phase>
      </AnimatePresence>
    </span>
  )
}

function ActionTip({
  side,
  label,
  shortcut,
  children
}: {
  side: "top" | "bottom" | "left" | "right"
  label: string
  shortcut?: string
  children: ReactElement
}) {
  return (
    <Tooltip delay={250} shortcut={shortcut}>
      <TooltipTrigger render={children} />
      <TooltipContent side={side} sideOffset={8}>
        <span data-slot="floating-button-group-tip">
          {label}
          {shortcut ? <TooltipShortcut /> : null}
        </span>
      </TooltipContent>
    </Tooltip>
  )
}

/**
 * 安静托盘里的分离式软按钮。一个共享高亮在指针或键盘焦点移到哪个按钮时，以位置和大小的弹簧形变跟随；
 * 指针离开托盘时淡出，按住按钮时原地加深。它是工具条唯一的悬停与焦点指示。
 * 方向键在按钮间移动焦点，Home / End 跳到两端，Enter / Space 触发。
 */
export function FloatingButtonGroup({
  items,
  label,
  variant = "muted",
  size = "md",
  orientation = "horizontal",
  iconOnly: groupIconOnly = false,
  tooltipSide,
  onAction,
  className,
  style
}: FloatingButtonGroupProps) {
  const reduced = useReducedMotion() ?? false
  const tray = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLButtonElement>())
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [pressing, setPressing] = useState(false)
  const [tabStop, setTabStop] = useState<string | null>(null)

  const actions = items.filter(isAction)
  const byId = new Map(actions.map(action => [action.id, action]))
  const enabled = (id: string | null) =>
    !!id && !!byId.get(id) && !byId.get(id)?.disabled
  // 指针在托盘里时优先于键盘焦点；指针停在禁用项上时交还焦点。
  const activeId = enabled(hoverId)
    ? hoverId
    : focusId && byId.has(focusId)
      ? focusId
      : null
  const stop = enabled(tabStop)
    ? tabStop
    : actions.find(action => !action.disabled)?.id ?? null
  const vertical = orientation === "vertical"
  const side = tooltipSide ?? (vertical ? "right" : "top")
  const idsKey = actions.map(action => action.id).join("\u0000")

  // 高亮放在 motion value 上，移动它不会重新渲染按钮。
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const width = useMotionValue(0)
  const height = useMotionValue(0)
  const opacity = useMotionValue(0)
  const scale = useMotionValue(1)
  const traveling = useRef(false)
  const activeRef = useRef(activeId)
  const pressingRef = useRef(pressing)

  /** 按钮在托盘坐标系里的精确盒子（offsetLeft 会取整，并受祖先 transform 影响）。 */
  const measure = useCallback((node: HTMLElement) => {
    const root = tray.current
    if (!root) return null
    const outer = root.getBoundingClientRect()
    const box = node.getBoundingClientRect()
    const unscale = outer.width ? root.offsetWidth / outer.width : 1
    const dpr = window.devicePixelRatio || 1
    const snap = (value: number) =>
      Math.round(value * unscale * dpr) / dpr
    return {
      // 托盘在窄容器或移动端会横向滚动，高亮按内容坐标定位，随内容一起滚动。
      x: snap(box.left - outer.left) - root.clientLeft + root.scrollLeft,
      y: snap(box.top - outer.top) - root.clientTop + root.scrollTop,
      width: snap(box.width),
      height: snap(box.height)
    }
  }, [])

  const place = useCallback(
    (id: string | null, mode: "move" | "follow") => {
      const node = id ? nodes.current.get(id) : undefined
      if (!node) {
        animate(opacity, 0, {
          duration: reduced ? DURATION.instant : DURATION.standard,
          ease: STANDARD_EASE
        })
        return
      }
      const rect = measure(node)
      if (!rect) return
      const visible = opacity.get() > 0.15
      // 在按钮间移动时走形变弹簧；从无到有出现和减少动态效果时就地落位。
      const travel =
        !reduced && visible && (mode === "move" || traveling.current)
      if (travel) {
        traveling.current = true
        animate(x, rect.x, MORPH_SPRING)
        animate(y, rect.y, MORPH_SPRING)
        animate(width, rect.width, MORPH_SPRING)
        animate(height, rect.height, {
          ...MORPH_SPRING,
          onComplete: () => {
            traveling.current = false
          }
        })
      } else {
        traveling.current = false
        x.jump(rect.x)
        y.jump(rect.y)
        width.jump(rect.width)
        height.jump(rect.height)
        if (!visible && !reduced) {
          scale.jump(0.94)
          animate(scale, pressingRef.current ? 0.965 : 1, SNAPPY_SPRING)
        }
      }
      if (opacity.get() !== 1) {
        animate(opacity, 1, {
          duration: reduced ? DURATION.instant : DURATION.fast,
          ease: STANDARD_EASE
        })
      }
    },
    [height, measure, opacity, reduced, scale, width, x, y]
  )

  useLayoutEffect(() => {
    activeRef.current = activeId
    place(activeId, "move")
  }, [activeId, place])

  useEffect(() => {
    pressingRef.current = pressing
    animate(
      scale,
      pressing && activeId ? 0.965 : 1,
      reduced ? { duration: 0 } : SNAPPY_SPRING
    )
  }, [activeId, pressing, reduced, scale])

  // 字体加载或容器回流会移动按钮；高亮直接跟随，不播放形变。
  useEffect(() => {
    const root = tray.current
    if (!root || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      if (activeRef.current) place(activeRef.current, "follow")
    })
    observer.observe(root)
    nodes.current.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [idsKey, place])

  // 原生监听，因为 React 的 pointer 事件会穿过 portal：从按钮移到它的提示上时不能算离开托盘。
  useEffect(() => {
    const root = tray.current
    if (!root) return
    const leave = () => {
      setHoverId(null)
      setPressing(false)
    }
    root.addEventListener("pointerleave", leave)
    return () => root.removeEventListener("pointerleave", leave)
  }, [])

  const buttons = () =>
    Array.from(
      tray.current?.querySelectorAll<HTMLButtonElement>("[data-fbg-item]") ?? []
    )

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const all = buttons()
    const index = all.findIndex(node => node === document.activeElement)
    if (index < 0) return
    const next = vertical ? "ArrowDown" : "ArrowRight"
    const previous = vertical ? "ArrowUp" : "ArrowLeft"
    const usable = (node: HTMLButtonElement) =>
      !node.disabled && node.getAttribute("aria-disabled") !== "true"
    let target: HTMLButtonElement | undefined
    if (event.key === "Home") target = all.find(usable)
    else if (event.key === "End") target = [...all].reverse().find(usable)
    else if (event.key === next || event.key === previous) {
      const step = event.key === next ? 1 : -1
      for (let offset = 1; offset <= all.length; offset += 1) {
        const candidate =
          all[(index + step * offset + all.length * offset) % all.length]!
        if (usable(candidate)) {
          target = candidate
          break
        }
      }
    } else return
    event.preventDefault()
    if (!target) return
    // 键盘重新拿回高亮，直到指针再次移动。
    setHoverId(null)
    target.focus()
  }

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (tray.current?.contains(event.relatedTarget as Node | null)) return
    setFocusId(null)
    setPressing(false)
  }

  const group = (
    <div
      ref={tray}
      className={className}
      style={style}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      data-slot="floating-button-group"
      data-variant={variant}
      data-size={size}
      data-orientation={orientation}
      data-pressing={pressing && activeId ? "" : undefined}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      <motion.span
        data-slot="floating-button-group-highlight"
        data-pressing={pressing && activeId ? "" : undefined}
        style={{ x, y, width, height, opacity, scale }}
        aria-hidden="true"
      />
      {items.map((item, position) => {
        if (item.type === "separator") {
          return (
            <span
              key={item.id ?? `separator-${position}`}
              data-slot="floating-button-group-separator"
              role="separator"
              aria-orientation={vertical ? "horizontal" : "vertical"}
            />
          )
        }
        if (item.type === "content") {
          return <Fragment key={item.id ?? `content-${position}`}>{item.content}</Fragment>
        }
        const {
          id,
          label: itemLabel,
          icon,
          onSelect,
          disabled = false,
          pressed,
          shortcut,
          reserveLabels = []
        } = item
        const iconOnly = !!icon && (item.iconOnly ?? groupIconOnly)
        const button = (
          <button
            ref={node => {
              if (node) nodes.current.set(id, node)
              else nodes.current.delete(id)
            }}
            type="button"
            data-slot="floating-button-group-item"
            data-fbg-item=""
            data-active={activeId === id ? "" : undefined}
            data-icon={icon ? "" : undefined}
            data-icon-only={iconOnly ? "" : undefined}
            aria-label={itemLabel}
            aria-pressed={pressed === undefined ? undefined : pressed}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            tabIndex={stop === id ? 0 : -1}
            onPointerMove={event => {
              if (event.pointerType === "mouse" || event.pointerType === "pen")
                setHoverId(id)
            }}
            onPointerDown={event => {
              if (disabled || event.button !== 0) return
              setHoverId(id)
              setPressing(true)
            }}
            onPointerUp={() => setPressing(false)}
            onPointerCancel={() => setPressing(false)}
            onPointerLeave={() => setPressing(false)}
            onKeyDown={event => {
              if (
                (event.key === "Enter" || event.key === " ") &&
                !event.repeat &&
                !disabled
              )
                setPressing(true)
            }}
            onKeyUp={event => {
              if (event.key === "Enter" || event.key === " ") setPressing(false)
            }}
            onFocus={event => {
              setTabStop(id)
              let keyboard = false
              try {
                keyboard = event.currentTarget.matches(":focus-visible")
              } catch {
                keyboard = false
              }
              setFocusId(keyboard ? id : null)
            }}
            onClick={() => {
              if (disabled) return
              onSelect?.()
              onAction?.(id)
            }}
          >
            <ItemBody
              label={itemLabel}
              icon={icon}
              iconOnly={iconOnly}
              reserve={reserveLabels}
              reduced={reduced}
            />
          </button>
        )
        // 提示不产生包裹元素，每个按钮都保持为托盘的直接子项，方便测量与排布。
        if (!iconOnly && !shortcut) return <Fragment key={id}>{button}</Fragment>
        return (
          <ActionTip key={id} side={side} label={itemLabel} shortcut={shortcut}>
            {button}
          </ActionTip>
        )
      })}
    </div>
  )

  return group
}
