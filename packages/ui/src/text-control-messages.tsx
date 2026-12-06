"use client"

import type { ReactNode } from "react"
import { FieldDescription, FieldError } from "@ui-sdk/react/field"
import { RollingNumber } from "./rolling-number"
import { SuggestionHeight } from "./suggestion-height"

function TextControlMessages({
  description,
  error
}: {
  description?: ReactNode
  error?: ReactNode
}) {
  return (
    <SuggestionHeight slot="text-control-messages">
      {description ? (
        <FieldDescription
          key={
            typeof description === "string"
              ? `description:${description.replace(/[0-9]+/g, "#")}`
              : "description"
          }
        >
          {typeof description === "string" &&
          !/[\u0590-\u08ff\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(
            description
          )
            ? description
                .split(/([0-9]+)/)
                .map((part, index) =>
                  index % 2 && Number.isSafeInteger(Number(part)) ? (
                    <RollingNumber
                      key={index}
                      value={Number(part)}
                      text={part}
                    />
                  ) : (
                    part
                  )
                )
            : description}
        </FieldDescription>
      ) : null}
      {error ? (
        <FieldError
          key={typeof error === "string" ? `error:${error}` : "error"}
        >
          {error}
        </FieldError>
      ) : null}
    </SuggestionHeight>
  )
}

export { TextControlMessages }
