"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  TokenInput as TokenInputPrimitive,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
} from "@ui-sdk/react/token-input"
import {
  TriggerMenu as TriggerMenuPrimitive,
  type TriggerDefinition,
} from "@ui-sdk/react/trigger-menu"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { CloseIcon } from "./icons"

export type TokenInputProps = ComponentProps<typeof TokenInputPrimitive> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
  placeholder?: string
  triggers?: TriggerDefinition[]
}

export function TokenInput({
  label,
  description,
  error,
  placeholder,
  triggers,
  renderToken,
  children,
  ...props
}: TokenInputProps) {
  const control = (
    <TokenInputPrimitive
      {...props}
      renderToken={
        renderToken ??
        ((token) => (
          <TokenInputToken>
            {token.label}
            <TokenInputTokenRemove>
              <CloseIcon />
            </TokenInputTokenRemove>
          </TokenInputToken>
        ))
      }
    >
      {children ?? (
        <>
          <TokenInputEditor placeholder={placeholder} />
          {triggers ? <TriggerMenuPrimitive triggers={triggers} /> : null}
        </>
      )}
    </TokenInputPrimitive>
  )

  if (!label && !description && !error) return control

  return (
    <Field>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {control}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}

export { TokenInputEditor, TokenInputToken, TokenInputTokenRemove }
