"use client"

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode
} from "react"
import {
  HoverCard as HoverCardPrimitive,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardTrigger
} from "@ui-sdk/react/hover-card"

const warmListeners = new Set<() => void>()
let openCards = 0
let warmUntil = 0
let cooldown: ReturnType<typeof setTimeout> | undefined

function notifyWarmth() {
  for (const listener of warmListeners) listener()
}

function subscribeToWarmth(listener: () => void) {
  warmListeners.add(listener)
  return () => warmListeners.delete(listener)
}

function isWarm() {
  return openCards > 0 || Date.now() < warmUntil
}

function trackOpenCard() {
  openCards += 1
  clearTimeout(cooldown)
  notifyWarmth()

  return () => {
    openCards -= 1
    if (openCards) return
    warmUntil = Date.now() + 300
    cooldown = setTimeout(() => {
      warmUntil = 0
      notifyWarmth()
    }, 300)
  }
}

const WarmEntrance = createContext(false)

export function HoverCardContent({
  side = "bottom",
  align = "start",
  sideOffset = 8,
  collisionPadding = 12,
  ...props
}: ComponentProps<typeof HoverCardContentPrimitive>) {
  const warm = useContext(WarmEntrance)
  return (
    <HoverCardContentPrimitive
      {...props}
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      data-warm-entrance={warm ? "" : undefined}
    />
  )
}

export type HoverCardProps = ComponentProps<typeof HoverCardPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 链接地址 */
  href?: string
  /** 浮层内容 */
  content?: ReactNode
}

export function HoverCard({
  trigger,
  href,
  content,
  children,
  delay,
  closeDelay = 140,
  open,
  defaultOpen,
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: HoverCardProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false)
  const warm = useSyncExternalStore(subscribeToWarmth, isWarm, () => false)
  const currentOpen = open ?? internalOpen
  const [warmEntrance, setWarmEntrance] = useState(false)
  const entering = useRef(false)
  useLayoutEffect(() => {
    if (!currentOpen) return
    if (!entering.current) {
      entering.current = true
      setWarmEntrance(isWarm())
    }
    return trackOpenCard()
  }, [currentOpen])

  return (
    <HoverCardPrimitive
      {...props}
      open={open}
      defaultOpen={defaultOpen}
      closeDelay={closeDelay}
      delay={delay ?? (warm ? 80 : 500)}
      onOpenChange={(next, details) => {
        onOpenChange?.(next, details)
        if (!details.canceled && open === undefined) setInternalOpen(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) entering.current = false
        onOpenChangeComplete?.(next)
      }}
    >
      <WarmEntrance.Provider value={warmEntrance}>
        {trigger === undefined ? (
          children
        ) : (
          <>
            <HoverCardTrigger href={href}>{trigger}</HoverCardTrigger>
            {content !== undefined ? (
              <HoverCardContent>
                {content}
              </HoverCardContent>
            ) : null}
          </>
        )}
      </WarmEntrance.Provider>
    </HoverCardPrimitive>
  )
}

export { HoverCardTrigger }
