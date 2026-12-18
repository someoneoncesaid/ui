"use client"

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode
} from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
  type HTMLMotionProps,
  type MotionProps,
  type TargetAndTransition,
  type Transition
} from "motion/react"
import {
  CheckIcon,
  CircleXIcon,
  CloseIcon,
  InfoCircleIcon,
  WarningTriangleIcon
} from "./icons"

export type AlertTone = "info" | "success" | "warning" | "danger"

type AlertDismissProps =
  | {
      /** 不显示关闭按钮。 */
      onDismiss?: undefined
      dismissLabel?: undefined
    }
  | {
      /** 显示关闭按钮；未受控时先收起高度，再调用。 */
      onDismiss: () => void
      /** 关闭按钮的无障碍名称。 */
      dismissLabel: string
    }

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** 提示语气，默认 info；danger 以 role="alert" 播报，其余为 status。 */
  tone?: AlertTone
  /** 主消息。 */
  title: ReactNode
  /** 可选补充说明，渲染在标题下方。 */
  children?: ReactNode
  /** 控制显隐；隐藏时收起高度并淡出。 */
  open?: boolean
  /** 尾部操作控件，例如重试、读取最新版本。 */
  actions?: ReactNode
} & AlertDismissProps

const icons = {
  info: InfoCircleIcon,
  success: CheckIcon,
  warning: WarningTriangleIcon,
  danger: CircleXIcon
}

const DURATION = { instant: 0.12, fast: 0.16, standard: 0.24 }
const ENTER_EASE = [0.16, 1, 0.3, 1] as const
const STANDARD_EASE = [0.22, 1, 0.36, 1] as const
const MORPH_SPRING: Transition = {
  type: "spring",
  visualDuration: 0.4,
  bounce: 0
}
const SNAPPY_SPRING: Transition = {
  type: "spring",
  visualDuration: 0.26,
  bounce: 0
}

type AlertBoxProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  tone?: AlertTone
  title: ReactNode
  children?: ReactNode
  actions?: ReactNode
  onDismiss?: () => void
  dismissLabel?: string
  reduce: boolean | null
  animateIcon?: boolean
}

const exitFast: Transition = {
  duration: DURATION.fast,
  ease: [...STANDARD_EASE]
}
const textIn: TargetAndTransition = {
  opacity: 0,
  y: "0.3em",
  filter: "blur(4px)"
}
const textOut: TargetAndTransition = {
  opacity: 0,
  y: "-0.3em",
  filter: "blur(2px)",
  transition: exitFast
}
const iconIn: TargetAndTransition = {
  opacity: 0,
  scale: 0.6,
  filter: "blur(2px)"
}
const shown: TargetAndTransition = {
  opacity: 1,
  y: "0em",
  scale: 1,
  filter: "blur(0px)"
}
const fadeOut: TargetAndTransition = {
  opacity: 0,
  transition: { duration: DURATION.instant }
}

/** 退场中的旧文案对辅助技术隐藏，读屏只保留当前文本。 */
function Swap(props: HTMLMotionProps<"span">) {
  const present = useIsPresent()
  return (
    <motion.span
      {...props}
      aria-hidden={present ? props["aria-hidden"] : true}
    />
  )
}

/** 跟随内容高度；morphKey 变化时把高度从旧值弹簧过渡到新值后交还 auto，普通回流立即生效。只在移动中裁切，静止时焦点环不被裁掉。 */
function HeightFrame({
  reduce,
  morphKey,
  children
}: {
  reduce: boolean | null
  morphKey: string
  children: ReactNode
}) {
  const frame = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const height = useMotionValue<number | "auto">("auto")
  const changedAt = useRef(0)
  useLayoutEffect(() => {
    changedAt.current = performance.now()
  }, [morphKey])
  useEffect(() => {
    const node = content.current
    if (!node || typeof ResizeObserver === "undefined") return
    let last: number | undefined
    let controls: AnimationPlaybackControls | undefined
    const settle = () => {
      height.jump("auto")
      if (frame.current)
        Object.assign(frame.current.style, { overflow: "", height: "auto" })
    }
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const next = entry.borderBoxSize?.[0]?.blockSize ?? node.offsetHeight
      const current = height.get()
      const from = typeof current === "number" ? current : last
      last = next
      controls?.stop()
      if (
        reduce ||
        from === undefined ||
        from === next ||
        performance.now() - changedAt.current > 120
      )
        return settle()
      if (frame.current)
        Object.assign(frame.current.style, {
          overflow: "hidden",
          height: `${from}px`
        })
      controls = animate(height, [from, next], {
        ...MORPH_SPRING,
        onComplete: settle
      })
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      controls?.stop()
    }
  }, [height, reduce])
  return (
    <motion.div ref={frame} data-slot="alert-copy" style={{ height }}>
      <div ref={content} data-slot="alert-copy-content">
        {children}
      </div>
    </motion.div>
  )
}

function AlertBox({
  tone = "info",
  title,
  children,
  actions,
  className,
  reduce,
  onDismiss,
  dismissLabel,
  animateIcon = false,
  role,
  ...props
}: AlertBoxProps) {
  const Icon = icons[tone]
  const text =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : null
  const hasDetails =
    children !== undefined &&
    children !== null &&
    children !== false &&
    children !== ""
  const hasActions =
    actions !== undefined && actions !== null && actions !== false
  const enter: Transition = reduce
    ? { duration: DURATION.instant }
    : { duration: DURATION.standard, ease: [...ENTER_EASE] }
  const swap: MotionProps = {
    initial: reduce ? { opacity: 0 } : textIn,
    animate: shown,
    exit: reduce ? fadeOut : textOut,
    transition: enter
  }
  return (
    <div
      {...props}
      className={className}
      data-slot="alert"
      data-tone={tone}
      role={role ?? (tone === "danger" ? "alert" : "status")}
    >
      {/* 语气变化时图标原地形变；刚出现时图标轻微落位。 */}
      <motion.span
        data-slot="alert-icon"
        initial={animateIcon && !reduce ? iconIn : false}
        animate={shown}
        transition={SNAPPY_SPRING}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <Swap
            key={tone}
            data-slot="alert-glyph"
            initial={reduce ? { opacity: 0 } : iconIn}
            animate={shown}
            exit={reduce ? fadeOut : { ...iconIn, transition: exitFast }}
            transition={reduce ? enter : SNAPPY_SPRING}
          >
            <Icon />
          </Swap>
        </AnimatePresence>
      </motion.span>
      {/* 文案列跟随内容高度，消息变长或变短时不跳动。 */}
      <HeightFrame
        reduce={reduce}
        morphKey={`${typeof title === "string" ? title : ""}\n${hasDetails}\n${text ?? ""}`}
      >
        <strong data-slot="alert-title">
          {typeof title === "string" ? (
            <AnimatePresence mode="popLayout" initial={false}>
              <Swap key={title} data-slot="alert-line" {...swap}>
                {title}
              </Swap>
            </AnimatePresence>
          ) : (
            title
          )}
        </strong>
        <AnimatePresence mode="popLayout" initial={false}>
          {hasDetails && (
            <motion.p key="details" data-slot="alert-description" {...swap}>
              {text === null ? (
                children
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  <Swap key={text} data-slot="alert-line" {...swap}>
                    {text}
                  </Swap>
                </AnimatePresence>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </HeightFrame>
      {hasActions && <div data-slot="alert-actions">{actions}</div>}
      {onDismiss && (
        <button
          type="button"
          data-slot="alert-dismiss"
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  )
}

/** 常驻提示条：帮助用户从异常中恢复或继续操作；支持语气图标、标题与说明、操作区、关闭和收起高度。 */
export function Alert({
  open,
  onDismiss,
  dismissLabel,
  ...props
}: AlertProps) {
  const reduce = useReducedMotion()
  const [dismissed, setDismissed] = useState(false)
  const shell = useRef<HTMLDivElement>(null)
  const setClip = (value: string) => {
    if (shell.current) shell.current.style.overflow = value
  }
  if (open === undefined && !onDismiss)
    return <AlertBox {...props} reduce={reduce} />
  const isOpen = open ?? !dismissed
  const dismiss =
    onDismiss &&
    (() => (open === undefined ? setDismissed(true) : onDismiss()))
  const presence: Transition = reduce
    ? { duration: 0 }
    : {
        height: MORPH_SPRING,
        opacity: { duration: DURATION.standard, ease: [...ENTER_EASE] }
      }
  const exit: TargetAndTransition = {
    height: 0,
    opacity: 0,
    transition: reduce
      ? { duration: 0 }
      : { height: MORPH_SPRING, opacity: exitFast }
  }
  // 显隐存在性一起收起高度与淡出，下方内容合拢而不是跳变。
  return (
    <AnimatePresence
      initial={false}
      onExitComplete={() => {
        if (open === undefined) onDismiss?.()
      }}
    >
      {isOpen && (
        <motion.div
          key="alert"
          data-slot="alert-presence"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={exit}
          transition={presence}
          ref={shell}
          onAnimationStart={() => setClip("hidden")}
          onAnimationComplete={() => setClip("")}
        >
          <AlertBox
            {...props}
            reduce={reduce}
            onDismiss={dismiss}
            dismissLabel={dismissLabel}
            animateIcon
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
