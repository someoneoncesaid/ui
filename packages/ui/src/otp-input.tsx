"use client"

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode
} from "react"
import {
  OTPInput as OTPInputPrimitive,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot
} from "@ui-sdk/react/otp-input"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"

export type OTPInputProps = ComponentProps<typeof OTPInputPrimitive> & {
  label?: ReactNode
  description?: ReactNode
  length?: number
}

function OTPFocusRing() {
  const ring = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const indicator = ring.current!
    const group = indicator.parentElement!
    const measure = (instant = false) => {
      const selected = group.querySelector<HTMLElement>(
        '[data-slot="otp-input-slot"][data-active]'
      )
      if (!selected) {
        indicator.removeAttribute("data-shown")
        return
      }
      const box = selected.getBoundingClientRect()
      const container = group.getBoundingClientRect()
      const glide = !instant && indicator.hasAttribute("data-shown")
      indicator.style.setProperty(
        "--ring-glide-duration",
        glide ? "260ms" : "0ms"
      )
      indicator.style.left = `${box.left - container.left}px`
      indicator.style.top = `${box.top - container.top}px`
      indicator.style.width = `${box.width}px`
      indicator.style.height = `${box.height}px`
      indicator.setAttribute("data-shown", "")
    }
    group.setAttribute("data-ring-ready", "")
    measure(true)
    const resize = new ResizeObserver(() => measure(true))
    resize.observe(group)
    const focus = new MutationObserver(() => measure())
    focus.observe(group, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-active"]
    })
    const direction = new MutationObserver(() => measure(true))
    direction.observe(group.ownerDocument.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ["dir"]
    })
    return () => {
      resize.disconnect()
      focus.disconnect()
      direction.disconnect()
      group.removeAttribute("data-ring-ready")
    }
  }, [])

  return <span ref={ring} data-slot="otp-focus-ring" aria-hidden="true" />
}

export function OTPInput({
  label,
  description,
  length = 6,
  children,
  ...props
}: OTPInputProps) {
  const indexes = Array.from({ length }, (_, index) => index)

  const control = (
    <OTPInputPrimitive {...props} maxLength={props.maxLength ?? length}>
      {children ?? (
        <OTPInputGroup>
          {indexes.map((index) => (
            <OTPInputSlot key={index} index={index}>
              {(state) =>
                state.char ? (
                  <span key={state.char} data-slot="otp-glyph">
                    {state.char}
                  </span>
                ) : null
              }
            </OTPInputSlot>
          ))}
          <OTPFocusRing />
        </OTPInputGroup>
      )}
    </OTPInputPrimitive>
  )

  if (!label && !description) return control

  return (
    <Field>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {control}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  )
}

export { OTPInputGroup, OTPInputSeparator, OTPInputSlot }
