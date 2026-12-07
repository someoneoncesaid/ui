"use client"

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode
} from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"

function AnimatedSwitchThumb() {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const thumb = ref.current
    const track = thumb?.parentElement
    if (!thumb || !track) return

    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    let checked = thumb.hasAttribute("data-checked")
    let releasedAt = -Infinity
    let stretch: Animation | undefined
    const release = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== " ") return
      releasedAt = performance.now()
    }
    const stop = () => stretch?.cancel()
    const observer = new MutationObserver(() => {
      const next = thumb.hasAttribute("data-checked")
      if (checked === next) return
      checked = next
      stop()
      if (
        preference.matches ||
        performance.now() - releasedAt < 250 ||
        track.matches(":active, [data-disabled], [data-readonly]")
      )
        return
      stretch = thumb.animate(
        [{ scale: "1" }, { scale: "1.16 1", offset: 0.4 }, { scale: "1" }],
        { duration: 340, easing: "ease-in-out" }
      )
    })
    observer.observe(thumb, {
      attributes: true,
      attributeFilter: ["data-checked"]
    })
    track.addEventListener("pointerup", release, true)
    track.addEventListener("keydown", release, true)
    track.addEventListener("keyup", release, true)
    preference.addEventListener("change", stop)
    return () => {
      observer.disconnect()
      track.removeEventListener("pointerup", release, true)
      track.removeEventListener("keydown", release, true)
      track.removeEventListener("keyup", release, true)
      preference.removeEventListener("change", stop)
      stop()
    }
  }, [])
  return <SwitchThumb ref={ref} />
}

export type SwitchProps = ComponentProps<typeof SwitchPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
}

export function Switch({
  label,
  description,
  children,
  ...props
}: SwitchProps) {
  const control = (
    <SwitchPrimitive {...props}>
      {children ?? <AnimatedSwitchThumb />}
    </SwitchPrimitive>
  )

  if (!label && !description) return control

  return (
    <Field>
      <div data-slot="stack">
        {label ? <FieldLabel>{label}</FieldLabel> : null}
        {description ? (
          <FieldDescription>{description}</FieldDescription>
        ) : null}
      </div>
      {control}
    </Field>
  )
}

export { SwitchThumb }
