"use client"

import type { ComponentProps, ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  Progress as ProgressPrimitive,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue
} from "@ui-sdk/react/progress"

import { CheckIcon } from "./icons"
import { ProgressCount } from "./progress-count"

function ProgressLabelText({ text }: { text: string }) {
  const reduced = useReducedMotion()
  if (reduced) return text

  return (
    <span data-slot="progress-label-text">
      <span data-slot="visually-hidden">{text}</span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          data-slot="progress-label-line"
          aria-hidden="true"
          initial={{ opacity: 0, y: "0.3em", filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{
            opacity: 0,
            y: "-0.3em",
            filter: "blur(2px)",
            transition: { duration: 0.16 }
          }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function ProgressDone({ complete }: { complete: boolean }) {
  const reduced = useReducedMotion()
  return (
    <AnimatePresence initial={false}>
      {complete ? (
        <motion.span
          key="done"
          data-slot="progress-done"
          aria-hidden="true"
          initial={
            reduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.6, filter: "blur(2px)" }
          }
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0.1 } }
              : {
                  opacity: 0,
                  scale: 0.6,
                  filter: "blur(2px)",
                  transition: { duration: 0.16 }
                }
          }
          transition={
            reduced
              ? { duration: 0.1 }
              : { type: "spring", visualDuration: 0.26, bounce: 0, delay: 0.24 }
          }
        >
          <CheckIcon />
        </motion.span>
      ) : null}
    </AnimatePresence>
  )
}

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
      {label ? (
        <ProgressLabel>
          {typeof label === "string" ? (
            <ProgressLabelText text={label} />
          ) : (
            label
          )}
        </ProgressLabel>
      ) : null}
      {showValue ? (
        <ProgressValue>
          {(state) => (
            <>
              <ProgressDone complete={state.status === "complete"} />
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
