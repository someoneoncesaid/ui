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
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { TextControlMessages } from "./text-control-messages"

export type OTPInputProps = ComponentProps<typeof OTPInputPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 输入位数 */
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
    const root = group.closest('[data-slot="otp-input"]')
    const field = root?.closest('[data-slot="field"]')
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const error = () => {
      if (!root?.querySelector('[aria-invalid="true"]')) return null
      return (
        field?.querySelector('[data-slot="field-error"]')?.textContent ?? ""
      )
    }
    let previous = error()
    let shake: Animation | undefined
    const cancelShake = () => shake?.cancel()
    const errors = new MutationObserver(() => {
      const current = error()
      if (previous === current) return
      previous = current
      cancelShake()
      if (current === null || preference.matches) return
      shake = group.animate(
        [0, -6, 5, -3, 2, 0].map((x) => ({ translate: `${x}px` })),
        { duration: 360, easing: "cubic-bezier(.2,0,.2,1)" }
      )
    })
    if (root)
      errors.observe(root, {
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-invalid"]
      })
    if (field) {
      errors.observe(field, {
        subtree: true,
        childList: true,
        characterData: true
      })
    }
    preference.addEventListener("change", cancelShake)
    return () => {
      errors.disconnect()
      preference.removeEventListener("change", cancelShake)
      cancelShake()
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
      <TextControlMessages description={description} />
    </Field>
  )
}

export { OTPInputGroup, OTPInputSeparator, OTPInputSlot }
