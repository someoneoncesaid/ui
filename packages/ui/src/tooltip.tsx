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
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger
} from "@ui-sdk/react/tooltip"

function TooltipText({ text }: { text: string }) {
  const reduced = useReducedMotion()
  const measure = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState<{ width: number; height: number }>()
  useLayoutEffect(() => {
    const node = measure.current
    if (!node) return
    const update = () => {
      const { offsetWidth: width, offsetHeight: height } = node
      if (!width && !height) return
      setSize((current) =>
        current?.width === width && current.height === height
          ? current
          : { width, height }
      )
    }
    const resize = new ResizeObserver(update)
    resize.observe(node)
    update()
    return () => resize.disconnect()
  }, [])

  return (
    <motion.span
      data-slot="tooltip-text-frame"
      initial={false}
      animate={size}
      transition={
        reduced
          ? { duration: 0 }
          : { type: "spring", visualDuration: 0.42, bounce: 0 }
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
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.16 }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </motion.span>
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
        <TooltipContent>
          {typeof content === "string" && content ? (
            <TooltipText text={content} />
          ) : (
            content
          )}
        </TooltipContent>
      ) : null}
    </TooltipPrimitive>
  )
}

export { TooltipContent, TooltipShortcut, TooltipTrigger }
