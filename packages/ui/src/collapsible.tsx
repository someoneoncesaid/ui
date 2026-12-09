"use client"

import type { ComponentProps, ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  Collapsible as CollapsiblePrimitive,
  CollapsiblePanel,
  CollapsibleTrigger
} from "@ui-sdk/react/collapsible"

function CollapsibleSummary({ children }: { children: string }) {
  const reduced = useReducedMotion()
  if (reduced) return <span data-slot="hint">{children}</span>

  return (
    <span data-slot="hint">
      <span data-slot="visually-hidden">{children}</span>
      <span data-slot="collapsible-summary-text" aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          {children.split(/(\s+)/).map((word, index) =>
            /\S/.test(word) ? (
              <motion.span
                key={`${index}:${word}`}
                initial={{ opacity: 0, y: "0.35em", filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  y: "-0.3em",
                  filter: "blur(2px)",
                  transition: { duration: 0.16 }
                }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                {word}
              </motion.span>
            ) : (
              <span key={`space:${index}`}>{word}</span>
            )
          )}
        </AnimatePresence>
      </span>
    </span>
  )
}

export type CollapsibleProps = ComponentProps<typeof CollapsiblePrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
}

export function Collapsible({ trigger, children, ...props }: CollapsibleProps) {
  if (trigger === undefined) {
    return <CollapsiblePrimitive {...props}>{children}</CollapsiblePrimitive>
  }

  return (
    <CollapsiblePrimitive {...props}>
      <CollapsibleTrigger>{trigger}</CollapsibleTrigger>
      <CollapsiblePanel>
        {(state) => (
          <div data-slot="collapsible-copy">
            {typeof children === "function" ? children(state) : children}
          </div>
        )}
      </CollapsiblePanel>
    </CollapsiblePrimitive>
  )
}

export { CollapsiblePanel, CollapsibleSummary, CollapsibleTrigger }
