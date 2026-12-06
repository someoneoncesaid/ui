"use client"

import type { ReactNode, Ref } from "react"
import { FieldDescription, FieldError } from "@ui-sdk/react/field"
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion
} from "motion/react"
import { RollingNumber } from "./rolling-number"
import { SuggestionHeight } from "./suggestion-height"

function TextControlMessage({
  kind,
  children,
  ref
}: {
  kind: "description" | "error"
  children: ReactNode
  ref?: Ref<HTMLDivElement>
}) {
  const present = useIsPresent()
  const Part = kind === "error" ? FieldError : FieldDescription
  return (
    <motion.div
      ref={ref}
      data-slot="text-control-message"
      inert={!present}
      aria-hidden={!present || undefined}
      exit={{
        opacity: 0,
        y: -4,
        filter: "blur(2px)",
        transition: { duration: 0.16 }
      }}
    >
      {present ? (
        <Part>{children}</Part>
      ) : (
        <span data-slot={`field-${kind}`}>{children}</span>
      )}
    </motion.div>
  )
}

function TextControlMessages({
  description,
  error
}: {
  description?: ReactNode
  error?: ReactNode
}) {
  const reduced = useReducedMotion()
  const descriptionKey =
    typeof description === "string" ? description.replace(/[0-9]+/g, "#") : ""
  const errorKey = typeof error === "string" ? error : ""
  const descriptionContent =
    typeof description === "string" &&
    !/[\u0590-\u08ff\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(description)
      ? description
          .split(/([0-9]+)/)
          .map((part, index) =>
            index % 2 && Number.isSafeInteger(Number(part)) ? (
              <RollingNumber key={index} value={Number(part)} text={part} />
            ) : (
              part
            )
          )
      : description

  return (
    <SuggestionHeight slot="text-control-messages">
      {reduced ? (
        <>
          {description ? (
            <FieldDescription>{descriptionContent}</FieldDescription>
          ) : null}
          {error ? <FieldError>{error}</FieldError> : null}
        </>
      ) : (
        <AnimatePresence initial={false} mode="popLayout">
          {description ? (
            <TextControlMessage
              kind="description"
              key={`description:${descriptionKey}`}
            >
              {descriptionContent}
            </TextControlMessage>
          ) : null}
          {error ? (
            <TextControlMessage kind="error" key={`error:${errorKey}`}>
              {error}
            </TextControlMessage>
          ) : null}
        </AnimatePresence>
      )}
    </SuggestionHeight>
  )
}

export { TextControlMessages }
