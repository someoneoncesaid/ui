"use client"

import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode
} from "react"
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react"
import { Button as ButtonPrimitive, type ButtonState } from "@ui-sdk/react/button"

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
export type ButtonSize = "sm" | "md" | "lg"

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> & {
  /** 按钮视觉变体，默认 primary。 */
  variant?: ButtonVariant
  /** 按钮尺寸，默认 md。 */
  size?: ButtonSize
}

const buttonVariants = {
  primary: "solid",
  secondary: "secondary",
  ghost: "ghost",
  danger: "destructive",
} as const

function setButtonPressDepth(element: HTMLElement) {
  const width = element.offsetWidth
  element.style.setProperty(
    "--measured-press-scale",
    String(width > 220 ? 0.985 : width <= 48 ? 0.96 : 0.97)
  )
}

function buttonLabel(children: ReactNode) {
  const nodes = Children.toArray(children)
  const labels = []
  const keys = []
  for (const node of nodes) {
    if (typeof node === "string" || typeof node === "number") {
      labels.push(String(node))
      keys.push(node)
    } else if (
      isValidElement<{ "aria-hidden"?: boolean | "true" }>(node) &&
      (node.props["aria-hidden"] === true || node.props["aria-hidden"] === "true")
    ) {
      const component = Object(node.type) as { displayName?: string; name?: string }
      const name = typeof node.type === "string"
        ? node.type
        : component.displayName ?? component.name
      keys.push([node.key, name])
    } else {
      return null
    }
  }
  const text = labels.join("")
  return text ? { text, labelKey: JSON.stringify(keys) } : null
}

function ButtonLabel({
  text,
  labelKey,
  children
}: {
  text: string
  labelKey: string
  children: ReactNode
}) {
  const content = useRef<HTMLSpanElement>(null)
  const previous = useRef(0)
  const width = useMotionValue<number | "auto">("auto")
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const element = content.current!
    const next = element.offsetWidth
    const oldWidth = width.get()
    const start = oldWidth === "auto" ? previous.current : oldWidth
    previous.current = next

    const resize = new ResizeObserver(([entry]) => {
      previous.current = entry.contentRect.width
    })
    resize.observe(element)
    const shouldAnimate = !reduced && start > 0 && next > 0 && start !== next
    if (shouldAnimate) width.jump(start)
    const movement =
      shouldAnimate
        ? animate(width, next, {
            type: "spring",
            visualDuration: 0.42,
            bounce: 0,
            onComplete: () => width.jump("auto")
          })
        : undefined
    if (!movement) width.jump("auto")

    return () => {
      movement?.stop()
      resize.disconnect()
    }
  }, [labelKey, reduced, width])

  return (
    <>
      <span data-slot="visually-hidden">{text}</span>
      <motion.span data-slot="button-label-slot" style={{ width }} aria-hidden="true">
        <span ref={content} data-slot="button-label-content">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={labelKey}
              data-slot="button-label-phase"
              initial={reduced ? false : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.1 } }}
              transition={{ duration: reduced ? 0 : 0.24 }}
            >
              {children}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.span>
    </>
  )
}

function renderButtonLabel(children: ReactNode) {
  const label = buttonLabel(children)
  return label ? <ButtonLabel {...label}>{children}</ButtonLabel> : children
}

export function Button({
  variant = "primary",
  size = "md",
  onPointerDown,
  onKeyDown,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      {...props}
      data-sink-button=""
      data-variant={buttonVariants[variant]}
      data-size={size}
      onPointerDown={(event) => {
        setButtonPressDepth(event.currentTarget)
        onPointerDown?.(event)
      }}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          setButtonPressDepth(event.currentTarget)
        }
        onKeyDown?.(event)
      }}
    >
      {typeof children === "function"
        ? (state: ButtonState) => renderButtonLabel(children(state))
        : renderButtonLabel(children)}
    </ButtonPrimitive>
  )
}

export const ThemeButton = Button
export type ThemeButtonProps = ButtonProps
export type ThemeButtonVariant = ButtonVariant
export type ThemeButtonSize = ButtonSize
