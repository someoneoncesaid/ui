"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

function CalendarViewport({
  children,
  disc = true,
}: {
  children: ReactNode
  /** Show the selection disc that glides between selected days. Turn off in multiple mode, where every pick would send it flying across the grid. */
  disc?: boolean
}) {
  const viewport = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = viewport.current!
    const table = host.querySelector<HTMLTableElement>(
      '[data-slot="calendar-grid"]'
    )
    const body = table?.tBodies[0]
    if (!table || !body) return
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const discEl = disc
      ? (() => {
          const el = host.ownerDocument.createElement("span")
          el.dataset.slot = "calendar-disc"
          el.setAttribute("aria-hidden", "true")
          host.append(el)
          return el
        })()
      : undefined
    let month = ""
    let snapshot: HTMLTableElement | undefined
    let outgoing: HTMLTableElement | undefined
    let movement: Animation | undefined
    let departure: Animation | undefined
    let discMovement: Animation | undefined
    let selected = ""
    let primed = false
    let discDay: HTMLElement | undefined

    const update = () => {
      const first = body.querySelector<HTMLElement>(
        '[data-slot="calendar-day"]:not([data-outside])'
      )
      const nextMonth = first?.dataset.value?.slice(0, 7) ?? ""
      const selectedDay = body.querySelector<HTMLElement>(
        `[data-slot="calendar-day"][data-selected]:not(
          [data-range-start], [data-range-middle], [data-range-end],
          [data-unavailable], [data-disabled], [aria-disabled="true"]
        )`
      )
      const nextSelected = selectedDay?.dataset.value ?? ""
      const changedMonth = month !== "" && month !== nextMonth
      const reduced = preference.matches
      const direction =
        (nextMonth > month ? 1 : -1) *
        (getComputedStyle(host).direction === "rtl" ? -1 : 1)
      const offset =
        changedMonth && movement
          ? new DOMMatrix(getComputedStyle(body).transform).m41
          : 0
      const incoming = offset + direction * (table.offsetWidth + 16)
      if (changedMonth) {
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
          outgoing
            .querySelectorAll("[data-disc-day]")
            .forEach((element) => element.removeAttribute("data-disc-day"))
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
                transform: `translateX(${incoming}px)`,
                opacity: 0.4,
              },
              { transform: "translateX(0)", opacity: 1 },
            ],
            { duration: 360, easing: "cubic-bezier(.16,1,.3,1)" }
          )
        }
      }
      if (discEl && (month !== nextMonth || selected !== nextSelected)) {
        // A selection appearing after the first layout (not on mount or a
        // resize reposition) grows in, as Arc's disc does, instead of jumping.
        const appearing =
          primed && !selected && !!selectedDay && !reduced && !changedMonth
        discEl.style.transition =
          reduced || changedMonth || !selected
            ? "none"
            : "transform 420ms cubic-bezier(.16,1,.3,1), opacity 140ms, scale 260ms cubic-bezier(.16,1,.3,1)"
        if (selectedDay) {
          // Mark the one day under the disc so CSS lets it go transparent
          // (see calendar.css); any other selected day keeps its background.
          if (discDay && discDay !== selectedDay) delete discDay.dataset.discDay
          discDay = selectedDay
          selectedDay.dataset.discDay = ""
          const day = selectedDay.getBoundingClientRect()
          const viewport = host.getBoundingClientRect()
          const style = getComputedStyle(selectedDay)
          const width = parseFloat(style.width) || selectedDay.offsetWidth
          const height = parseFloat(style.height) || selectedDay.offsetHeight
          const scaleX = day.width / width || 1
          const scaleY = day.height / height || 1
          const slide = new DOMMatrix(getComputedStyle(body).transform).m41
          const left = (day.left - viewport.left) / scaleX - host.clientLeft - slide
          const top = (day.top - viewport.top) / scaleY - host.clientTop
          discEl.style.width = `${width}px`
          discEl.style.height = `${height}px`
          discEl.style.transform = `translate(${left}px, ${top}px)`
          if (changedMonth && !reduced) {
            discMovement = discEl.animate(
              [
                {
                  transform: `translate(${left + incoming}px, ${top}px)`,
                  opacity: 0.4,
                },
                { transform: `translate(${left}px, ${top}px)`, opacity: 1 },
              ],
              { duration: 360, easing: "cubic-bezier(.16,1,.3,1)" }
            )
          }
          discEl.style.opacity = "1"
          if (appearing) {
            discMovement?.cancel()
            discMovement = discEl.animate(
              [
                { opacity: 0, scale: "0.6" },
                { opacity: 1, scale: "1" },
              ],
              { duration: 260, easing: "cubic-bezier(.16,1,.3,1)" }
            )
          }
          host.dataset.disc = ""
        } else {
          discEl.style.opacity = "0"
          delete host.dataset.disc
          if (discDay) {
            delete discDay.dataset.discDay
            discDay = undefined
          }
        }
        selected = nextSelected
        primed = true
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
      attributeFilter: [
        "data-selected", "data-value", "data-outside",
        "data-unavailable", "data-disabled", "aria-disabled"
      ],
    })
    const resize = new ResizeObserver(() => {
      primed = false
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
        if (discEl) discEl.style.transition = "none"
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
      discEl?.remove()
      delete host.dataset.disc
    }
  }, [disc])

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
    const direction =
      (month > old.month ? 1 : -1) *
      (getComputedStyle(span).direction === "rtl" ? -1 : 1)
    const leaving = span.ownerDocument.createElement("span")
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
