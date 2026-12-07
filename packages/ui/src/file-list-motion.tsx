"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

function FileListMotion({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = frame.current!
    const list = host.querySelector<HTMLElement>(
      '[data-slot="file-input-list"]'
    )!
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const spring =
      getComputedStyle(host).getPropertyValue("--ease-spring").trim() ||
      "cubic-bezier(.22,1,.36,1)"
    const snapshots = new Map<
      HTMLElement,
      {
        x: number
        y: number
        width: number
        height: number
        visualX: number
        visualY: number
        opacity: number
        copy: HTMLElement
      }
    >()
    const movements = new Map<HTMLElement, Animation>()
    const departures = new Map<HTMLElement, Animation[]>()
    let height = parseFloat(getComputedStyle(list).height) || 0
    let size: Animation | undefined
    let sampling = 0
    let visible = host.checkVisibility()

    const sample = () => {
      for (const [row, snapshot] of snapshots) {
        if (!row.isConnected) continue
        const style = getComputedStyle(row)
        const transform = new DOMMatrix(style.transform)
        snapshot.visualX = snapshot.x + transform.m41
        snapshot.visualY = snapshot.y + transform.m42
        snapshot.opacity = Number(style.opacity)
      }
      sampling = movements.size ? requestAnimationFrame(sample) : 0
    }
    const stop = () => {
      size?.cancel()
      size = undefined
      for (const movement of movements.values()) movement.cancel()
      movements.clear()
      for (const [ghost, animations] of departures) {
        animations.forEach((animation) => animation.cancel())
        ghost.remove()
      }
      departures.clear()
      cancelAnimationFrame(sampling)
      sampling = 0
      host.style.height = ""
      host.style.overflow = ""
    }
    const update = (initial = false) => {
      const rows = Array.from(
        list.querySelectorAll<HTMLElement>('[data-slot="file-input-item"]')
      )
      const live = new Set(rows)
      const changed =
        rows.length !== snapshots.size ||
        rows.some((row) => !snapshots.has(row))
      const nextHeight = parseFloat(getComputedStyle(list).height) || 0
      const fromHeight = size
        ? parseFloat(getComputedStyle(host).height)
        : height
      const shown = host.checkVisibility()
      const immediate = initial || preference.matches || !shown || !visible
      visible = shown
      if (immediate) stop()

      for (const [row, snapshot] of snapshots) {
        if (live.has(row)) continue
        movements.get(row)?.cancel()
        movements.delete(row)
        snapshots.delete(row)
        if (immediate) continue
        const ghost = document.createElement("div")
        ghost.dataset.slot = "file-input-exit"
        ghost.setAttribute("aria-hidden", "true")
        ghost.inert = true
        Object.assign(ghost.style, {
          left: `${snapshot.visualX}px`,
          top: `${snapshot.visualY}px`,
          width: `${snapshot.width}px`,
          height: `${snapshot.height}px`
        })
        const copy = snapshot.copy
        copy.removeAttribute("id")
        copy
          .querySelectorAll("[id]")
          .forEach((element) => element.removeAttribute("id"))
        copy.style.marginTop = "0"
        ghost.append(copy)
        host.append(ghost)
        const collapse = ghost.animate(
          [{ height: `${snapshot.height}px` }, { height: "0px" }],
          {
            duration: 400,
            easing: spring,
            fill: "forwards"
          }
        )
        const fade = ghost.animate(
          [{ opacity: snapshot.opacity }, { opacity: 0 }],
          {
            duration: 120,
            easing: "cubic-bezier(.22,1,.36,1)",
            fill: "forwards"
          }
        )
        departures.set(ghost, [collapse, fade])
        collapse.onfinish = () => {
          departures.delete(ghost)
          ghost.remove()
          collapse.cancel()
          fade.cancel()
        }
      }
      const container = host.getBoundingClientRect()
      const hostStyle = getComputedStyle(host)
      const scaleX = container.width / parseFloat(hostStyle.width) || 1
      const scaleY = container.height / parseFloat(hostStyle.height) || scaleX
      for (const row of rows) {
        if (immediate) row.removeAttribute("data-file-input-entering")
        const previous = snapshots.get(row)
        const box = row.getBoundingClientRect()
        const style = getComputedStyle(row)
        const transform = new DOMMatrix(style.transform)
        const x = (box.left - container.left) / scaleX - transform.m41
        const y = (box.top - container.top) / scaleY - transform.m42
        const snapshot = {
          x,
          y,
          width: parseFloat(style.width),
          height: parseFloat(style.height),
          visualX: immediate || !previous ? x : previous.x + transform.m41,
          visualY: immediate || !previous ? y : previous.y + transform.m42,
          opacity: Number(style.opacity),
          copy: host.ownerDocument.importNode(row, true)
        }
        snapshots.set(row, snapshot)
        if (immediate || !changed) continue
        const dx = previous ? previous.x + transform.m41 - x : 0
        const dy = previous ? previous.y + transform.m42 - y : 0
        if (previous && Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) continue
        movements.get(row)?.cancel()
        if (!previous) {
          snapshot.opacity = 0
          row.setAttribute("data-file-input-entering", "")
        }
        const movement = row.animate(
          previous
            ? [
                {
                  transform: `translate(${dx}px, ${dy}px)`,
                  opacity: Number(style.opacity)
                },
                { transform: "translate(0, 0)", opacity: 1 }
              ]
            : [{ opacity: 0 }, { opacity: 1 }],
          {
            duration: previous ? 400 : 240,
            easing: previous ? spring : "cubic-bezier(.16,1,.3,1)"
          }
        )
        movements.set(row, movement)
        movement.onfinish = () => {
          if (movements.get(row) !== movement) return
          movements.delete(row)
          snapshot.visualX = x
          snapshot.visualY = y
          snapshot.opacity = 1
        }
      }
      if (!immediate && nextHeight !== height) {
        size?.cancel()
        host.style.height = `${nextHeight}px`
        host.style.overflow = "clip"
        const movement = host.animate(
          [{ height: `${fromHeight}px` }, { height: `${nextHeight}px` }],
          { duration: 400, easing: spring }
        )
        size = movement
        movement.onfinish = () => {
          if (size !== movement) return
          size = undefined
          host.style.height = ""
          host.style.overflow = ""
        }
      }
      height = nextHeight
      if (movements.size && !sampling) sampling = requestAnimationFrame(sample)
    }
    update(true)
    const changes = new MutationObserver(() => update())
    changes.observe(list, { subtree: true, childList: true })
    const resize = new ResizeObserver(() => update())
    resize.observe(list)
    const reduce = () => {
      if (preference.matches) {
        stop()
        update(true)
      }
    }
    preference.addEventListener("change", reduce)
    return () => {
      changes.disconnect()
      resize.disconnect()
      preference.removeEventListener("change", reduce)
      stop()
    }
  }, [])

  return (
    <div ref={frame} data-slot="file-input-frame">
      {children}
    </div>
  )
}

export { FileListMotion }
