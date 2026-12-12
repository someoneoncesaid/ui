"use client"

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode
} from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  Tooltip as TooltipPrimitive,
  TooltipContent as TooltipContentPrimitive,
  TooltipShortcut,
  TooltipTrigger
} from "@ui-sdk/react/tooltip"

function TooltipText({ text }: { text: string }) {
  const reduced = useReducedMotion()
  const measure = useRef<HTMLSpanElement>(null)
  const previousText = useRef<string | undefined>(undefined)
  const [size, setSize] = useState<{
    width: number
    height: number
    changedText: boolean
  }>()
  useLayoutEffect(() => {
    const node = measure.current
    if (!node) return
    const update = () => {
      const { offsetWidth: width, offsetHeight: height } = node
      if (!width && !height) return
      const changedText =
        previousText.current !== undefined && previousText.current !== text
      previousText.current = text
      setSize((current) =>
        current?.width === width && current.height === height
          ? current
          : { width, height, changedText }
      )
    }
    const resize = new ResizeObserver(update)
    resize.observe(node)
    update()
    return () => resize.disconnect()
  }, [text])

  return (
    <motion.span
      data-slot="tooltip-text-frame"
      initial={false}
      animate={size && { width: size.width, height: size.height }}
      transition={
        size?.changedText && !reduced
          ? { type: "spring", visualDuration: 0.42, bounce: 0 }
          : { duration: 0 }
      }
    >
      <span ref={measure} data-slot="tooltip-text-measure" aria-hidden="true">
        {text}
      </span>
      <span data-slot="visually-hidden">{text}</span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          data-slot="tooltip-text-line"
          aria-hidden="true"
          initial={reduced ? false : { opacity: 0, y: "0.3em", filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced
            ? { opacity: 0, transition: { duration: 0 } }
            : { opacity: 0, y: "-0.3em", filter: "blur(2px)", transition: { duration: 0.12 } }}
          transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  )
}

export function TooltipContent({
  children,
  ...props
}: ComponentProps<typeof TooltipContentPrimitive>) {
  return (
    <TooltipContentPrimitive {...props}>
      {typeof children === "string" && children
        ? <TooltipText text={children} />
        : children}
    </TooltipContentPrimitive>
  )
}

export type TooltipProps = ComponentProps<typeof TooltipPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 浮层内容 */
  content?: ReactNode
  /** 标签 */
  label?: string
}

export function Tooltip({
  trigger,
  content,
  label,
  children,
  ...props
}: TooltipProps) {
  if (trigger === undefined) {
    return <TooltipPrimitive {...props}>{children}</TooltipPrimitive>
  }

  return (
    <TooltipPrimitive {...props}>
      <TooltipTrigger aria-label={label}>{trigger}</TooltipTrigger>
      {content !== undefined ? (
        <TooltipContent>{content}</TooltipContent>
      ) : null}
    </TooltipPrimitive>
  )
}

export { TooltipShortcut, TooltipTrigger }
