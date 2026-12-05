"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

function CalendarViewport({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = viewport.current!
    const table = host.querySelector<HTMLTableElement>(
      '[data-slot="calendar-grid"]'
    )!
    const body = table.tBodies[0]
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const disc = document.createElement("span")
    disc.dataset.slot = "calendar-disc"
    disc.setAttribute("aria-hidden", "true")
    host.append(disc)
    let month = ""
    let snapshot: HTMLTableElement | undefined
    let outgoing: HTMLTableElement | undefined
    let movement: Animation | undefined
    let departure: Animation | undefined
    let discMovement: Animation | undefined
    let selected = ""

    function update() {
      const first = body.querySelector<HTMLElement>(
        '[data-slot="calendar-day"]:not([data-outside])'
      )
      const nextMonth = first?.dataset.value?.slice(0, 7) ?? ""
      const selectedDay = body.querySelector<HTMLElement>(
        "[data-selected]:not([data-range-start], [data-range-middle], [data-range-end])"
      )
      const nextSelected = selectedDay?.dataset.value ?? ""
      const changedMonth = month !== "" && month !== nextMonth
      const reduced = preference.matches
      if (changedMonth) {
        const direction = nextMonth > month ? 1 : -1
        const offset = movement
          ? new DOMMatrix(getComputedStyle(body).transform).m41
          : 0
        movement?.cancel()
        departure?.cancel()
        discMovement?.cancel()
        outgoing?.remove()
        if (!reduced && snapshot) {
          const distance = table.offsetWidth + 16
          outgoing = snapshot
          outgoing.dataset.slot = "calendar-outgoing"
          outgoing.inert = true
          outgoing.setAttribute("aria-hidden", "true")
          outgoing.removeAttribute("id")
          outgoing
            .querySelectorAll("[id]")
            .forEach((element) => element.removeAttribute("id"))
          host.append(outgoing)
          departure = outgoing.tBodies[0].animate(
            [
              { transform: `translateX(${offset}px)`, opacity: 1 },
              {
                transform: `translateX(${-direction * distance}px)`,
                opacity: 0.4,
              },
            ],
            { duration: 360, easing: "cubic-bezier(.16,1,.3,1)" }
          )
          const leaving = outgoing
          departure.onfinish = () => leaving.remove()
          movement = body.animate(
            [
              {
                transform: `translateX(${offset + direction * distance}px)`,
                opacity: 0.4,
              },
              { transform: "translateX(0)", opacity: 1 },
            ],
            { duration: 360, easing: "cubic-bezier(.16,1,.3,1)" }
          )
        }
      }
      if (month !== nextMonth || selected !== nextSelected) {
        disc.style.transition =
          reduced || changedMonth || !selected
            ? "none"
            : "transform 420ms cubic-bezier(.16,1,.3,1), opacity 140ms, scale 260ms cubic-bezier(.16,1,.3,1)"
        if (selectedDay) {
          const width = selectedDay.offsetWidth
          const height = selectedDay.offsetHeight
          const left = table.offsetLeft + selectedDay.offsetLeft
          const top = table.offsetTop + selectedDay.offsetTop
          disc.style.width = `${width}px`
          disc.style.height = `${height}px`
          disc.style.transform = `translate(${left}px, ${top}px)`
          if (changedMonth && !reduced) {
            const direction = nextMonth > month ? 1 : -1
            discMovement = disc.animate(
              [
                {
                  transform: `translate(${left + direction * (table.offsetWidth + 16)}px, ${top}px)`,
                  opacity: 0.4,
                },
                { transform: `translate(${left}px, ${top}px)`, opacity: 1 },
              ],
              { duration: 360, easing: "cubic-bezier(.16,1,.3,1)" }
            )
          }
          disc.style.opacity = "1"
          host.dataset.disc = ""
        } else {
          disc.style.opacity = "0"
          delete host.dataset.disc
        }
        selected = nextSelected
      }
      month = nextMonth
      snapshot = table.cloneNode(true) as HTMLTableElement
    }

    update()
    const observer = new MutationObserver(update)
    observer.observe(table, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-selected", "data-value", "data-outside"],
    })
    const resize = new ResizeObserver(() => {
      month = ""
      selected = ""
      update()
    })
    resize.observe(table)
    const finish = () => {
      if (preference.matches) {
        movement?.cancel()
        departure?.cancel()
        outgoing?.remove()
        disc.style.transition = "none"
        discMovement?.cancel()
      }
    }
    preference.addEventListener("change", finish)
    return () => {
      observer.disconnect()
      resize.disconnect()
      preference.removeEventListener("change", finish)
      movement?.cancel()
      departure?.cancel()
      outgoing?.remove()
      discMovement?.cancel()
      disc.remove()
    }
  }, [])

  return (
    <div data-slot="calendar-viewport" ref={viewport}>
      {children}
    </div>
  )
}

function CalendarTitle({ month, label }: { month: string; label: string }) {
  const title = useRef<HTMLSpanElement>(null)
  const previous = useRef({ month, label })

  useLayoutEffect(() => {
    const span = title.current!
    const old = previous.current
    previous.current = { month, label }
    if (
      old.month === month ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }
    const direction = month > old.month ? 1 : -1
    const leaving = document.createElement("span")
    leaving.textContent = old.label
    span.parentElement!.append(leaving)
    const enter = span.animate(
      [
        { opacity: 0, transform: `translateX(${direction * 12}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 240, easing: "cubic-bezier(.16,1,.3,1)" }
    )
    const exit = leaving.animate(
      [
        { opacity: 1, transform: "translateX(0)" },
        { opacity: 0, transform: `translateX(${-direction * 12}px)` },
      ],
      { duration: 140, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
    )
    exit.onfinish = () => leaving.remove()
    return () => {
      enter.cancel()
      exit.cancel()
      leaving.remove()
    }
  }, [month, label])

  return (
    <>
      <span data-slot="calendar-title" aria-hidden="true">
        <span ref={title}>{label}</span>
      </span>
      <span data-slot="calendar-announcement">{label}</span>
    </>
  )
}

export { CalendarViewport, CalendarTitle }
