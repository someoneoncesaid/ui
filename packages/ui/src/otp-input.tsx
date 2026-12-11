"use client"

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode
} from "react"
import {
  OTPInput as OTPInputPrimitive,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot
} from "@ui-sdk/react/otp-input"
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react"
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
    const root = indicator.parentElement!
    const measure = (instant = false) => {
      const selected = root.querySelector<HTMLElement>(
        '[data-slot="otp-input-slot"][data-active]'
      )
      if (!selected) {
        indicator.removeAttribute("data-shown")
        return
      }
      const box = selected.getBoundingClientRect()
      const container = root.getBoundingClientRect()
      const style = getComputedStyle(selected)
      const width = parseFloat(style.width)
      const height = parseFloat(style.height)
      if (!width || !height || !box.width || !box.height) return
      const left = ((box.left - container.left) * width) / box.width
      const top = ((box.top - container.top) * height) / box.height
      const glide = !instant && indicator.hasAttribute("data-shown")
      indicator.style.setProperty(
        "--ring-glide-duration",
        glide ? "260ms" : "0ms"
      )
      indicator.style.left = `${left - root.clientLeft + root.scrollLeft}px`
      indicator.style.top = `${top - root.clientTop + root.scrollTop}px`
      indicator.style.width = `${width}px`
      indicator.style.height = `${height}px`
      indicator.setAttribute("data-shown", "")
    }
    root.setAttribute("data-ring-ready", "")
    measure(true)
    const resize = new ResizeObserver(() => measure(true))
    resize.observe(root)
    const focus = new MutationObserver((changes) => {
      if (changes.some(({ type, target }) =>
        type === "attributes" ||
        (target instanceof HTMLElement &&
          !target.closest('[data-slot="otp-input-slot"]'))
      )) {
        measure()
      }
    })
    focus.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-active"]
    })
    const direction = new MutationObserver(() => measure(true))
    direction.observe(root.ownerDocument.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ["dir"]
    })
    const field = root.closest('[data-slot="field"]')
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const error = () => {
      if (!root.querySelector('[aria-invalid="true"]')) return null
      const message = field?.querySelector('[data-slot="field-error"]')
      return (
        message?.querySelector('[data-slot="visually-hidden"]')?.textContent ??
        message?.textContent ??
        ""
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
      shake = root.animate(
        [0, -6, 5, -3, 2, 0].map((x) => ({ translate: `${x}px` })),
        { duration: 360, easing: "cubic-bezier(.2,0,.2,1)" }
      )
    })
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
      root.removeAttribute("data-ring-ready")
    }
  }, [])

  return <span ref={ring} data-slot="otp-focus-ring" aria-hidden="true" />
}

function OTPGlyph({
  char,
  delay,
  reduced
}: {
  char: string
  delay: number
  reduced: boolean | null
}) {
  const [entryDelay] = useState(delay)
  const present = useIsPresent()

  return (
    <motion.span
      data-slot="otp-glyph"
      data-exiting={present ? undefined : ""}
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, y: "0.35em", filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        scale: reduced ? 1 : 0.9,
        filter: reduced ? "none" : "blur(2px)",
        transition: { duration: reduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }
      }}
      transition={{
        duration: reduced ? 0 : 0.24,
        delay: reduced ? 0 : entryDelay / 1000,
        ease: [0.16, 1, 0.3, 1]
      }}
    >
      {char}
    </motion.span>
  )
}

function OTPSlots({ value, length }: { value: string; length: number }) {
  const reduced = useReducedMotion()
  const [fill, setFill] = useState({ value, stagger: false })
  if (value !== fill.value) {
    const changed = Array.from({ length }, (_, index) => index).filter(
      (index) => value[index] && value[index] !== fill.value[index]
    )
    setFill({ value, stagger: changed.length > 1 })
  }

  return (
    <OTPInputGroup>
      {Array.from({ length }, (_, index) => (
        <OTPInputSlot key={index} index={index}>
          {({ char }) => (
            <AnimatePresence initial={false}>
              {char ? (
                <OTPGlyph
                  key={char}
                  char={char}
                  delay={fill.stagger ? index * 35 : 0}
                  reduced={reduced}
                />
              ) : null}
            </AnimatePresence>
          )}
        </OTPInputSlot>
      ))}
    </OTPInputGroup>
  )
}

export function OTPInput({
  label,
  description,
  length = 6,
  children,
  ...props
}: OTPInputProps) {
  const maxLength = props.maxLength ?? length
  const control = (
    <OTPInputPrimitive {...props} maxLength={maxLength}>
      {(state) => (
        <>
          {typeof children === "function"
            ? children(state)
            : children ?? <OTPSlots value={state.value} length={maxLength} />}
          <OTPFocusRing />
        </>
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
