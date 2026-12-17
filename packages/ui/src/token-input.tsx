"use client"

import { useMemo, useState, type ComponentProps, type ReactNode } from "react"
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

export type TokenInputTokenizeOptions = {
  /** 分隔符：字符串按字符拆分，或传正则；输入到分隔符时把前面的文本转成 token。 */
  separators?: string | RegExp
  /** 自动生成 token 的 type，默认 `"token"`。 */
  type?: string
  /** 文本转成 token 前的整理；返回空字符串或 null 时丢弃。默认只去除首尾空白。 */
  normalize?: (text: string) => string | null
  /** 是否忽略与已有 token 重复的文本，默认 `false`。 */
  unique?: boolean
  /** 提交（Enter）时是否把尚未转换的文本也转成 token，默认 `true`。 */
  submit?: boolean
}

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
  /** 输入到分隔符或提交时自动把文本转成 token，适合标签 / 关键词输入。 */
  tokenize?: TokenInputTokenizeOptions
}

function escapeSeparatorChar(char: string): string {
  return char.replace(/[\\\]\[^$.*+?(){}|/-]/gu, "\\$&")
}

function separatorPatterns(
  separators: string | RegExp | undefined
): { split: RegExp; trailing: RegExp } | null {
  if (separators === undefined) return null
  let source: string
  let flags: string
  if (typeof separators === "string") {
    if (!separators) return null
    source = `[${Array.from(separators).map(escapeSeparatorChar).join("")}]+`
    flags = "u"
  } else {
    if (!separators.source) return null
    source = separators.source
    flags = separators.flags.replace(/[gy]/gu, "")
  }
  return {
    split: new RegExp(source, flags),
    trailing: new RegExp(`(?:${source})\\s*$`, flags)
  }
}

function autoTokenId(type: string, label: string): string {
  let hash = 2166136261
  for (const char of `${type}\0${label}`) {
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 16777619)
  }
  return `token-${(hash >>> 0).toString(36)}-${label.length}`
}

function tokenizeValue(
  value: TokenInputProps["value"] & {},
  options: TokenInputTokenizeOptions,
  patterns: { split: RegExp; trailing: RegExp } | null,
  tokenizeAll: boolean
) {
  const type = options.type ?? "token"
  const unique = options.unique === true
  const normalize = options.normalize ?? ((text: string) => text)
  const result: NonNullable<TokenInputProps["value"]> = []
  const seen = new Set<string>()

  const makeToken = (raw: string) => {
    const cleaned = normalize(raw.trim())
    const label = cleaned?.trim()
    if (!label) return null
    return { id: autoTokenId(type, label), type, value: label, label }
  }
  const pushToken = (token: NonNullable<TokenInputProps["value"]>[number] & object) => {
    if (unique) {
      const key = `${token.type}\u0000${token.value}`
      if (seen.has(key)) return
      seen.add(key)
    }
    const last = result[result.length - 1]
    if (last !== undefined && !(typeof last === "string" && /\s$/u.test(last))) {
      result.push(" ")
    }
    result.push(token)
  }
  const pushText = (text: string) => {
    if (text) result.push(text)
  }

  for (const segment of value) {
    if (typeof segment !== "string") {
      pushToken(segment)
      continue
    }
    if (!patterns || !patterns.split.test(segment)) {
      if (tokenizeAll) {
        const token = makeToken(segment)
        if (token) pushToken(token)
      } else {
        pushText(segment)
      }
      continue
    }
    const trailing = patterns.trailing.test(segment)
    const parts = segment.split(patterns.split)
    const complete = tokenizeAll || trailing ? parts : parts.slice(0, -1)
    for (const part of complete) {
      const token = makeToken(part)
      if (token) pushToken(token)
    }
    if (!tokenizeAll && !trailing) {
      const rest = parts[parts.length - 1]?.trim()
      if (rest) pushText((result.length > 0 ? " " : "") + rest)
    }
  }
  if (result.length > 0 && typeof result[result.length - 1] !== "string") {
    result.push(" ")
  }
  return result
}

function sameValueShape(
  first: NonNullable<TokenInputProps["value"]>,
  second: NonNullable<TokenInputProps["value"]>
): boolean {
  if (first.length !== second.length) return false
  return first.every((segment, index) => {
    const other = second[index]
    if (typeof segment === "string" || typeof other === "string") return segment === other
    return (
      segment.id === other.id &&
      segment.type === other.type &&
      segment.value === other.value &&
      segment.label === other.label
    )
  })
}

function TokenizingTokenInput({
  tokenize,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  ...props
}: ComponentProps<typeof TokenInputPrimitive> & {
  tokenize: TokenInputTokenizeOptions
}) {
  const patterns = useMemo(
    () => separatorPatterns(tokenize.separators),
    [tokenize.separators]
  )
  const controlled = value !== undefined
  const [internal, setInternal] = useState<NonNullable<TokenInputProps["value"]>>(
    () =>
      tokenizeValue(
        (defaultValue ?? []) as NonNullable<TokenInputProps["value"]>,
        tokenize,
        patterns,
        true
      )
  )
  const shown = controlled
    ? (value as NonNullable<TokenInputProps["value"]>)
    : internal
  const normalize = (
    next: NonNullable<TokenInputProps["value"]>,
    all: boolean
  ) => {
    const normalized = tokenizeValue(next, tokenize, patterns, all)
    return sameValueShape(normalized, next) ? next : normalized
  }
  return (
    <TokenInputPrimitive
      {...props}
      value={shown}
      onValueChange={(next, details) => {
        const normalized = normalize(
          next,
          details.reason === "paste" || details.reason === "drop"
        )
        if (!controlled) setInternal(normalized)
        onValueChange?.(normalized, details)
      }}
      onSubmit={
        tokenize.submit === false
          ? onSubmit
          : (next, details) => {
              const normalized = normalize(next, true)
              if (!controlled) setInternal(normalized)
              onSubmit?.(normalized, details)
            }
      }
    />
  )
}

export function TokenInput({
  label,
  description,
  error,
  placeholder,
  triggers,
  tokenize,
  renderToken,
  children,
  ...props
}: TokenInputProps) {
  const renderTokenValue =
    renderToken ??
    ((token) => (
      <TokenInputToken>
        {token.label}
        <TokenInputTokenRemove>
          <CloseIcon />
        </TokenInputTokenRemove>
      </TokenInputToken>
    ))
  const content = children ?? (
    <>
      <SuggestionHeight slot="token-input-frame">
        <TokenInputEditor placeholder={placeholder} />
        {renderToken ? null : <TokenMotion />}
      </SuggestionHeight>
      {triggers ? <TriggerMenuPrimitive triggers={triggers} /> : null}
    </>
  )
  const control = tokenize ? (
    <TokenizingTokenInput
      {...props}
      tokenize={tokenize}
      renderToken={renderTokenValue}
    >
      {content}
    </TokenizingTokenInput>
  ) : (
    <TokenInputPrimitive {...props} renderToken={renderTokenValue}>
      {content}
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
