"use client"

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { AnimatePresence, motion } from "motion/react"

const spring = (duration: number) => {
  const frequency = (2 * Math.PI) / (duration * 1.2)
  return {
    type: "spring" as const,
    stiffness: frequency * frequency,
    damping: 2 * frequency
  }
}

const slot = {
  enter: (direction: number) => ({
    width: 0,
    scale: 0.6,
    opacity: 0,
    y: `${direction * 0.3}em`,
    filter: "blur(4px)"
  }),
  center: {
    width: "auto",
    scale: 1,
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      width: spring(0.42),
      scale: spring(0.42),
      opacity: spring(0.42),
      y: spring(0.26),
      filter: { duration: 0.24 }
    }
  },
  exit: (direction: number) => ({
    width: 0,
    scale: 0.6,
    opacity: 0,
    y: `${direction * -0.3}em`,
    filter: "blur(2px)",
    transition: {
      width: spring(0.4),
      scale: spring(0.4),
      y: { duration: 0.14 },
      opacity: { duration: 0.1 },
      filter: { duration: 0.1 }
    }
  })
}
const motionPreference = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(callback: () => void) {
  const preference = matchMedia(motionPreference)
  preference.addEventListener("change", callback)
  return () => preference.removeEventListener("change", callback)
}

function Wheel({ digit, direction }: { digit: number; direction: number }) {
  const element = useRef<HTMLSpanElement>(null)
  const wheel = useRef({
    digit,
    target: digit,
    position: digit,
    velocity: 0,
    time: 0
  })
  useLayoutEffect(() => {
    const node = element.current!
    const state = wheel.current
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const frequency = (2 * Math.PI) / (0.26 * 1.2)
    let frame = 0
    const advance = (time: number) => {
      const elapsed = state.time ? (time - state.time) / 1000 : 0
      const offset = state.position - state.target
      const momentum = state.velocity + frequency * offset
      const decay = Math.exp(-frequency * elapsed)
      state.position = state.target + (offset + momentum * elapsed) * decay
      state.velocity = (state.velocity - frequency * momentum * elapsed) * decay
      state.time = time
    }
    advance(performance.now())
    state.target +=
      direction > 0
        ? (digit - state.digit + 10) % 10
        : -((state.digit - digit + 10) % 10)
    state.digit = digit
    const glyphs = node.querySelectorAll<HTMLElement>("[data-digit]")
    const paint = () => {
      for (const glyph of glyphs) {
        const offset =
          ((((Number(glyph.dataset.digit) - state.position) % 10) + 15) % 10) -
          5
        const distance = Math.abs(offset)
        glyph.style.translate = `0 ${offset * 1.05}em`
        glyph.style.opacity = String(Math.max(0, 1 - distance ** 1.5 * 1.1))
        glyph.style.visibility = distance >= 1 ? "hidden" : "visible"
        glyph.style.filter =
          distance < 0.02 || distance >= 1 ? "none" : `blur(${distance * 3}px)`
      }
    }
    const tick = (time: number) => {
      cancelAnimationFrame(frame)
      if (reduced.matches) {
        state.position = state.target
        state.velocity = 0
        state.time = time
      } else advance(time)
      if (
        Math.abs(state.position - state.target) < 0.002 &&
        Math.abs(state.velocity) < 0.02
      ) {
        state.position = state.target
        state.velocity = 0
      } else frame = requestAnimationFrame(tick)
      paint()
    }
    const sync = () => tick(performance.now())
    sync()
    reduced.addEventListener("change", sync)
    return () => {
      cancelAnimationFrame(frame)
      reduced.removeEventListener("change", sync)
    }
  }, [digit, direction])
  return (
    <span ref={element} data-slot="rolling-column" aria-hidden="true">
      <span data-slot="rolling-sizer">0</span>
      {Array.from({ length: 10 }, (_, number) => (
        <span
          key={number}
          data-digit={number}
          style={{ visibility: number === digit ? "visible" : "hidden" }}
        >
          {number}
        </span>
      ))}
    </span>
  )
}

function RollingNumber({ value, text }: { value: number; text: string }) {
  const reduced = useSyncExternalStore(
    subscribeToMotion,
    () => matchMedia(motionPreference).matches,
    () => false
  )
  const [trail, setTrail] = useState({ value, direction: 1 })
  if (trail.value !== value)
    setTrail({ value, direction: value > trail.value ? 1 : -1 })
  const direction =
    trail.value === value ? trail.direction : value > trail.value ? 1 : -1
  if (/[\u0590-\u08ff\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(text))
    return <span data-slot="rolling-static">{text}</span>
  let place = [...text].filter((character) => /[0-9]/.test(character)).length
  const columns = [...text].map((character, index) => {
    const digit = /[0-9]/.test(character)
    const key = digit
      ? `digit-${--place}`
      : `symbol-${place}-${index}-${character}`
    const Column = reduced ? "span" : motion.span
    return (
      <Column
        key={key}
        data-slot={digit ? "rolling-digit-slot" : "rolling-symbol"}
        aria-hidden="true"
        {...(!reduced && {
          custom: direction,
          variants: slot,
          initial: "enter",
          animate: "center",
          exit: "exit"
        })}
      >
        {digit ? (
          <Wheel digit={Number(character)} direction={direction} />
        ) : character === " " ? (
          " "
        ) : (
          character
        )}
      </Column>
    )
  })
  return (
    <span data-slot="rolling-number">
      <span data-slot="rolling-text">{text}</span>
      {reduced ? (
        columns
      ) : (
        <AnimatePresence initial={false} custom={direction}>
          {columns}
        </AnimatePresence>
      )}
    </span>
  )
}

export { RollingNumber }
