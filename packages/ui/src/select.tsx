"use client"

import { useState, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react"
import {
  Select as SelectPrimitive,
  type SelectProps as SelectPrimitiveProps,
  SelectClear,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@ui-sdk/react/select"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "@ui-sdk/react/field"
import { CheckIcon, ChevronDownIcon, CloseIcon } from "./icons"
import { RollingNumber } from "./rolling-number"

const selectValueMotion = {
  enter: (direction: number) => ({
    opacity: 0,
    y: `${direction * 0.35}em`,
    filter: "blur(3px)"
  }),
  center: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: (direction: number) => ({
    opacity: 0,
    y: `${direction * -0.25}em`,
    filter: "blur(2px)",
    transition: { duration: 0.1 }
  })
}

function SelectValueText({ text, index }: { text: string; index: number }) {
  const reduced = useReducedMotion()
  const [previous, setPrevious] = useState({ index, direction: 1 })
  const direction =
    index === previous.index
      ? previous.direction
      : index > previous.index
        ? 1
        : -1
  if (index !== previous.index) setPrevious({ index, direction })
  if (reduced) return text

  return (
    <span data-slot="select-value-motion">
      <span data-slot="visually-hidden">{text}</span>
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={text}
          data-slot="select-value-line"
          aria-hidden="true"
          custom={direction}
          variants={selectValueMotion}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const chipSlotMotion = {
  enter: { width: 0, opacity: 0 },
  shown: {
    width: "auto",
    opacity: 1,
    transition: {
      width: { type: "spring", visualDuration: 0.4, bounce: 0 },
      opacity: { duration: 0.16 }
    }
  },
  exit: {
    width: 0,
    opacity: 0,
    transition: {
      width: { type: "spring", visualDuration: 0.4, bounce: 0 },
      opacity: { duration: 0.12 }
    }
  }
} satisfies Variants

const chipMotion = {
  enter: { scale: 0.9, filter: "blur(4px)" },
  shown: {
    scale: 1,
    filter: "blur(0px)",
    transition: { type: "spring", visualDuration: 0.26, bounce: 0 }
  },
  exit: { scale: 0.9, filter: "blur(2px)", transition: { duration: 0.12 } }
} satisfies Variants

function SelectMultipleValue({
  labels,
  values,
  placeholder
}: {
  labels: string[]
  values: string[]
  placeholder: string
}) {
  const reduced = useReducedMotion()
  const remaining = labels.length - 2
  return (
    <>
      <span data-slot="visually-hidden">{labels.join(", ") || placeholder}</span>
      <span data-slot="select-multiple-values" aria-hidden="true">
        <AnimatePresence initial={false}>
          {labels.slice(0, 2).map((label, index) => (
            <motion.span
              key={`value:${values[index] ?? index}`}
              data-slot="select-multiple-chip-slot"
              variants={reduced ? undefined : chipSlotMotion}
              initial="enter"
              animate="shown"
              exit="exit"
            >
              <motion.span
                data-slot="select-multiple-chip"
                variants={reduced ? undefined : chipMotion}
              >
                {label}
              </motion.span>
            </motion.span>
          ))}
          {remaining > 0 ? (
            <motion.span
              key="count"
              data-slot="select-multiple-chip-slot"
              data-count=""
              variants={reduced ? undefined : chipSlotMotion}
              initial="enter"
              animate="shown"
              exit="exit"
            >
              <span data-slot="select-multiple-count">
                <RollingNumber value={remaining} text={`+${remaining}`} />
              </span>
            </motion.span>
          ) : null}
        </AnimatePresence>
        {labels.length === 0 ? <span>{placeholder}</span> : null}
      </span>
    </>
  )
}

export type SelectOption = {
  value: string
  label: ReactNode
  disabled?: boolean
}

export type SelectProps<Multiple extends boolean | undefined = false> =
  SelectPrimitiveProps<string, Multiple> & {
    /** 子节点 */
    children?: ReactNode
    /** 选项列表 */
    options?: SelectOption[]
    /** 标签 */
    label?: ReactNode
    /** 辅助说明 */
    description?: ReactNode
    /** 错误提示 */
    error?: ReactNode
  }

export function Select<Multiple extends boolean | undefined = false>({
  options,
  label,
  description,
  error,
  children,
  ...props
}: SelectProps<Multiple>) {
  // Object rest loses the conditional multiple/value relationship.
  const primitiveProps = props as SelectPrimitiveProps<string, Multiple>
  const trigger = (
    <SelectTrigger>
      {primitiveProps.multiple ? (
        <SelectValue>
          {({ labels, value }) => (
            <SelectMultipleValue
              labels={labels}
              values={Array.isArray(value) ? value : []}
              placeholder={primitiveProps.placeholder ?? ""}
            />
          )}
        </SelectValue>
      ) : (
        <SelectValue>
          {(state) => (
            <SelectValueText
              text={
                state.placeholder
                  ? (primitiveProps.placeholder ?? "")
                  : state.label
              }
              index={
                options?.findIndex(
                  (option) => option.value === state.value
                ) ?? -1
              }
            />
          )}
        </SelectValue>
      )}
      <ChevronDownIcon />
    </SelectTrigger>
  )
  const control = (
    <SelectPrimitive<string, Multiple> {...primitiveProps}>
      {children ?? (
        <>
          {primitiveProps.multiple ? (
            <div data-slot="row" data-select-multiple-control="">
              {trigger}
              <SelectClear aria-label="Clear selections">
                <CloseIcon />
              </SelectClear>
            </div>
          ) : (
            trigger
          )}
          <SelectContent>
            {options?.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
                <SelectItemIndicator
                  keepMounted={primitiveProps.multiple}
                  data-draw-check={primitiveProps.multiple ? "" : undefined}
                >
                  <CheckIcon />
                </SelectItemIndicator>
              </SelectItem>
            ))}
          </SelectContent>
        </>
      )}
    </SelectPrimitive>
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

export {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
}
