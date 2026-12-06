"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  TokenInput as TokenInputPrimitive,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove
} from "@ui-sdk/react/token-input"
import {
  TriggerMenu as TriggerMenuPrimitive,
  type TriggerDefinition
} from "@ui-sdk/react/trigger-menu"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { TextControlMessages } from "./text-control-messages"
import { CloseIcon } from "./icons"
import { SuggestionHeight } from "./suggestion-height"
import { TokenMotion } from "./token-motion"

export type TokenInputProps = ComponentProps<typeof TokenInputPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /** 占位文案 */
  placeholder?: string
  /** 触发字符列表 */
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
          <SuggestionHeight slot="token-input-frame">
            <TokenInputEditor placeholder={placeholder} />
            {renderToken ? null : <TokenMotion />}
          </SuggestionHeight>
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
      <TextControlMessages description={description} error={error} />
    </Field>
  )
}

export { TokenInputEditor, TokenInputToken, TokenInputTokenRemove }
