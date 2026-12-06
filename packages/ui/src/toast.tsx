"use client"

import type { ComponentProps } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  ToastDescription as ToastDescriptionPrimitive,
  ToastTitle as ToastTitlePrimitive
} from "@ui-sdk/react/toast"

function ToastText({ text }: { text: string }) {
  const reduced = useReducedMotion()
  if (reduced) return text

  return (
    <>
      <span data-slot="visually-hidden">{text}</span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          data-slot="toast-text-line"
          aria-hidden="true"
          initial={{ opacity: 0, y: "0.25em", filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: "-0.25em", transition: { duration: 0.12 } }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </>
  )
}

function ToastTitle({
  render,
  ...props
}: ComponentProps<typeof ToastTitlePrimitive>) {
  return (
    <ToastTitlePrimitive
      {...props}
      render={
        render ??
        (({ children, ...part }) => (
          <div {...part}>
            {typeof children === "string" ? (
              <ToastText text={children} />
            ) : (
              children
            )}
          </div>
        ))
      }
    />
  )
}

function ToastDescription({
  render,
  ...props
}: ComponentProps<typeof ToastDescriptionPrimitive>) {
  return (
    <ToastDescriptionPrimitive
      {...props}
      render={
        render ??
        (({ children, ...part }) => (
          <div {...part}>
            {typeof children === "string" ? (
              <ToastText text={children} />
            ) : (
              children
            )}
          </div>
        ))
      }
    />
  )
}

export { ToastTitle, ToastDescription }

export {
  Toast,
  ToastAction,
  ToastClose,
  ToastRegion,
  createToaster
} from "@ui-sdk/react/toast"
