"use client"

import { useLayoutEffect, useRef } from "react"
import { animate, useMotionValue } from "motion/react"

function ProgressCount({
  percent,
  text
}: {
  percent: number | null
  text: string
}) {
  const count = useRef<HTMLSpanElement>(null)
  const progress = useMotionValue(percent ?? 0)

  useLayoutEffect(() => {
    const node = count.current
    const indicator = node
      ?.closest('[data-slot="progress"]')
      ?.querySelector<HTMLElement>("[data-progress-motion]")
    if (!node || !indicator) return
    if (percent === null) {
      indicator.style.removeProperty("--progress-animated")
      indicator.removeAttribute("data-progress-animated")
      return
    }

    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const formattedPercent = text === `${Math.round(percent)}%`
    let animation: ReturnType<typeof animate> | undefined
    const paint = (value: number) => {
      indicator.style.setProperty("--progress-animated", `${value}%`)
      if (formattedPercent) node.textContent = `${Math.round(value)}%`
    }
    const update = () => {
      animation?.stop()
      if (preference.matches) progress.jump(percent)
      else
        animation = animate(progress, percent, {
          type: "spring",
          visualDuration: 0.4,
          bounce: 0
        })
      paint(progress.get())
    }

    indicator.setAttribute("data-progress-animated", "")
    const unsubscribe = progress.on("change", paint)
    preference.addEventListener("change", update)
    update()
    return () => {
      animation?.stop()
      unsubscribe()
      indicator.style.removeProperty("--progress-animated")
      indicator.removeAttribute("data-progress-animated")
      preference.removeEventListener("change", update)
    }
  }, [percent, progress, text])

  return (
    <span ref={count} data-slot="progress-count">
      {text}
    </span>
  )
}

export { ProgressCount }
