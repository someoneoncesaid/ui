"use client"

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode
} from "react"
import {
  SegmentedControl as SegmentedControlPrimitive,
  SegmentedControlIndicator,
  SegmentedControlItem
} from "@ui-sdk/react/segmented-control"

export type SegmentedControlOption = {
  value: string
  label: ReactNode
  disabled?: boolean
}

export type SegmentedControlProps = ComponentProps<
  typeof SegmentedControlPrimitive
> & {
  /** 子节点 */
  children?: ReactNode
  /** 选项列表 */
  options?: SegmentedControlOption[]
}

/** Keeps the selected item in view and fades the edges when the row overflows. */
function useSegmentedViewport(frame: React.RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const track = frame.current?.querySelector<HTMLElement>(
      '[data-slot="segmented-control"]'
    )
    if (!track) return

    const edges = () => {
      const remaining = track.scrollWidth - track.clientWidth
      const offset =
        getComputedStyle(track).direction === "rtl"
          ? remaining + track.scrollLeft
          : track.scrollLeft
      track.toggleAttribute("data-fade-start", offset > 1)
      track.toggleAttribute("data-fade-end", remaining - offset > 1)
    }

    const reveal = (initial = false) => {
      const selected = track.querySelector<HTMLElement>('[aria-checked="true"]')
      if (!selected || track.scrollWidth <= track.clientWidth) return
      const box = selected.getBoundingClientRect()
      const viewport = track.getBoundingClientRect()
      const inset = Math.max(
        0,
        Math.min(20, (track.clientWidth - box.width) / 2)
      )
      const delta =
        box.width > track.clientWidth
          ? getComputedStyle(track).direction === "rtl"
            ? box.right - viewport.right
            : box.left - viewport.left
          : box.left < viewport.left + inset
            ? box.left - viewport.left - inset
            : box.right > viewport.right - inset
              ? box.right - viewport.right + inset
              : 0
      if (delta)
        track.scrollBy({
          left: delta,
          behavior:
            initial || matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth"
        })
    }

    edges()
    reveal(true)
    const resize = new ResizeObserver(() => {
      edges()
      reveal(true)
    })
    const observeItems = () => {
      resize.disconnect()
      resize.observe(track)
      for (const item of track.querySelectorAll(
        '[data-slot="segmented-control-item"]'
      ))
        resize.observe(item)
    }
    observeItems()
    const selection = new MutationObserver((records) => {
      if (records.some(({ type }) => type === "childList")) observeItems()
      reveal()
    })
    selection.observe(track, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-checked"]
    })
    track.addEventListener("scroll", edges, { passive: true })
    return () => {
      resize.disconnect()
      selection.disconnect()
      track.removeEventListener("scroll", edges)
    }
  }, [frame])
}

export function SegmentedControl({
  options,
  children,
  ...props
}: SegmentedControlProps) {
  const frame = useRef<HTMLDivElement>(null)
  useSegmentedViewport(frame)

  return (
    <div ref={frame} data-slot="segmented-frame">
      <SegmentedControlPrimitive {...props}>
        {children ?? (
          <>
            <SegmentedControlIndicator />
            {options?.map((option) => (
              <SegmentedControlItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SegmentedControlItem>
            ))}
          </>
        )}
      </SegmentedControlPrimitive>
    </div>
  )
}

export { SegmentedControlIndicator, SegmentedControlItem }
