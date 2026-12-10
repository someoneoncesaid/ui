"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Drawer as DrawerPrimitive,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger
} from "@ui-sdk/react/drawer"
import { CloseIcon } from "./icons"
import { DialogText } from "./dialog-text"

export type DrawerProps = ComponentProps<typeof DrawerPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 标题 */
  title?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 底部操作区 */
  footer?: ReactNode
  /** 关闭按钮的无障碍标签 */
  closeLabel?: string
}

export function Drawer({
  side = "right",
  trigger,
  title,
  description,
  footer,
  closeLabel = "Close",
  children,
  ...props
}: DrawerProps) {
  if (
    trigger === undefined &&
    title === undefined &&
    description === undefined &&
    footer === undefined
  ) {
    return (
      <DrawerPrimitive {...props} side={side}>
        {children}
      </DrawerPrimitive>
    )
  }

  const heading =
    title || description ? (
      <div data-slot="stack">
        {title ? (
          <DrawerTitle>
            <DialogText>{title}</DialogText>
          </DrawerTitle>
        ) : null}
        {description ? (
          <DrawerDescription>
            <DialogText>{description}</DialogText>
          </DrawerDescription>
        ) : null}
      </div>
    ) : null

  return (
    <DrawerPrimitive {...props} side={side}>
      {trigger !== undefined ? <DrawerTrigger>{trigger}</DrawerTrigger> : null}
      <DrawerBackdrop data-bottom-sheet={side === "bottom" ? "" : undefined} />
      <DrawerContent>
        {side === "bottom" ? (
          <div data-slot="drawer-header">
            <DrawerHandle aria-label="Resize sheet" />
            <div data-slot="drawer-heading">
              {heading}
              <DrawerClose aria-label={closeLabel}>
                <CloseIcon />
              </DrawerClose>
            </div>
          </div>
        ) : heading ? (
          <div data-slot="drawer-header">
            {heading}
            <DrawerClose aria-label={closeLabel}>
              <CloseIcon />
            </DrawerClose>
          </div>
        ) : null}
        <div
          data-slot="drawer-body"
          onScroll={
            side === "bottom"
              ? (event) =>
                  event.currentTarget
                    .closest('[data-slot="drawer-content"]')
                    ?.toggleAttribute(
                      "data-scrolled",
                      event.currentTarget.scrollTop > 0
                    )
              : undefined
          }
        >
          {children}
        </div>
        {footer ? <div data-slot="drawer-footer">{footer}</div> : null}
      </DrawerContent>
    </DrawerPrimitive>
  )
}

export function BottomSheet(props: Omit<DrawerProps, "side">) {
  return <Drawer {...props} side="bottom" />
}

export function DrawerHeader(props: ComponentProps<"div">) {
  return <div {...props} data-slot="drawer-header" />
}

export function DrawerBody(props: ComponentProps<"div">) {
  return <div {...props} data-slot="drawer-body" />
}

export function DrawerFooter(props: ComponentProps<"div">) {
  return <div {...props} data-slot="drawer-footer" />
}

export function DrawerForm(props: ComponentProps<"form">) {
  return <form {...props} data-theme-part="drawer-form" />
}

export {
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger
}
export {
  DrawerBackdrop as BottomSheetBackdrop,
  DrawerClose as BottomSheetClose,
  DrawerContent as BottomSheetContent,
  DrawerDescription as BottomSheetDescription,
  DrawerHandle as BottomSheetHandle,
  DrawerTitle as BottomSheetTitle,
  DrawerTrigger as BottomSheetTrigger
} from "@ui-sdk/react/drawer"
