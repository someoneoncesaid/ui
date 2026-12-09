"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

function DialogText({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  if (reduced || typeof children !== "string") return children

  return (
    <span data-slot="dialog-copy">
      <span data-slot="visually-hidden">{children}</span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={children}
          aria-hidden="true"
          initial={{ opacity: 0, y: "0.3em", filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{
            opacity: 0,
            y: "-0.3em",
            filter: "blur(2px)",
            transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
          }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export { DialogText }
