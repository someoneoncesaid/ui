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

function MessageCopy({ text }: { text: string }) {
  if (/[\u0590-\u08ff\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(text))
    return text

  return (
    <>
      <span data-slot="visually-hidden">{text}</span>
      <span data-slot="text-control-words" aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          {text.split(/(\s+)/).map((word, index) => {
            if (!word) return null
            if (/^\s+$/.test(word))
              return <span key={`space:${index}`}>{word}</span>
            const value = Number(word.replace(/[,%]/g, ""))
            const rolls =
              /^\d[\d,.]*%?$/.test(word) && Number.isFinite(value)

            return (
              <motion.span
                data-slot="text-control-word"
                key={`${index}:${rolls ? "#" : word}`}
                initial={{ opacity: 0, y: "0.35em", filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  y: "-0.35em",
                  filter: "blur(2px)",
                  transition: { duration: 0.16 }
                }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                {rolls ? <RollingNumber value={value} text={word} /> : word}
              </motion.span>
            )
          })}
        </AnimatePresence>
      </span>
    </>
  )
}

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
  const descriptionContent =
    !reduced && typeof description === "string" ? (
      <MessageCopy text={description} />
    ) : description
  const errorContent =
    !reduced && typeof error === "string" ? <MessageCopy text={error} /> : error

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
              key="description"
            >
              {descriptionContent}
            </TextControlMessage>
          ) : null}
          {error ? (
            <TextControlMessage kind="error" key="error">
              {errorContent}
            </TextControlMessage>
          ) : null}
        </AnimatePresence>
      )}
    </SuggestionHeight>
  )
}

export { TextControlMessages }
