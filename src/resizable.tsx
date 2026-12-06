"use client"

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps
} from "react"
import {
  Resizable as ResizablePrimitive,
  ResizableHandle as ResizableHandlePrimitive,
  ResizablePanel,
  createResizableController
} from "@ui-sdk/react/resizable"
import { ChevronDownIcon } from "./icons"

const ResizableControllerContext = createContext<ReturnType<
  typeof createResizableController
> | null>(null)

function Resizable({
  controller,
  ...props
}: ComponentProps<typeof ResizablePrimitive>) {
  const [localController] = useState(createResizableController)
  const activeController = controller ?? localController
  return (
    <ResizableControllerContext value={activeController}>
      <ResizablePrimitive {...props} controller={activeController} />
    </ResizableControllerContext>
  )
}

function ResizableHandle({
  children,
  onPointerDown,
  onClick,
  ...props
}: ComponentProps<typeof ResizableHandlePrimitive>) {
  const controller = useContext(ResizableControllerContext)
  const pressed = useRef<{ panel: Element; x: number; y: number } | null>(null)
  const tracking = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      tracking.current?.abort()
      pressed.current = null
    },
    []
  )
  return (
    <ResizableHandlePrimitive
      {...props}
      onPointerDown={(event) => {
        pressed.current = null
        tracking.current?.abort()
        onPointerDown?.(event)
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.currentTarget.hasAttribute("data-disabled")
        )
          return
        const panel = [
          event.currentTarget.previousElementSibling,
          event.currentTarget.nextElementSibling
        ].find((element) =>
          element?.matches('[data-slot="resizable-panel"][data-collapsed]')
        )
        if (!panel) return
        pressed.current = { panel, x: event.clientX, y: event.clientY }
        const abort = new AbortController()
        tracking.current = abort
        const doc = event.currentTarget.ownerDocument
        doc.addEventListener(
          "pointermove",
          (move) => {
            const start = pressed.current
            if (
              start &&
              Math.hypot(move.clientX - start.x, move.clientY - start.y) > 4
            )
              pressed.current = null
          },
          { capture: true, signal: abort.signal }
        )
        doc.addEventListener("pointerup", () => abort.abort(), {
          capture: true,
          signal: abort.signal
        })
        doc.addEventListener(
          "pointercancel",
          () => {
            pressed.current = null
            abort.abort()
          },
          { capture: true, signal: abort.signal }
        )
      }}
      onClick={(event) => {
        const start = pressed.current
        pressed.current = null
        onClick?.(event)
        if (
          event.defaultPrevented ||
          !start ||
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4 ||
          !start.panel.hasAttribute("data-collapsed")
        )
          return
        controller?.expand(start.panel.id, {
          reason: "collapse",
          event: event.nativeEvent
        })
      }}
    >
      {children ?? (
        <>
          <span
            data-slot="resizable-restore"
            data-side="before"
            aria-hidden="true"
          >
            <ChevronDownIcon />
          </span>
          <span
            data-slot="resizable-restore"
            data-side="after"
            aria-hidden="true"
          >
            <ChevronDownIcon />
          </span>
        </>
      )}
    </ResizableHandlePrimitive>
  )
}

export { Resizable, ResizableHandle, ResizablePanel }
