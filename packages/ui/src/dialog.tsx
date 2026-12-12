"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Dialog as DialogPrimitive,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
import { CloseIcon } from "./icons"
import { DialogText } from "./dialog-text"

export function DialogTitle({
  children,
  ...props
}: ComponentProps<typeof DialogTitlePrimitive>) {
  return (
    <DialogTitlePrimitive {...props}>
      {typeof children === "string" ? <DialogText>{children}</DialogText> : children}
    </DialogTitlePrimitive>
  )
}

export function DialogDescription({
  children,
  ...props
}: ComponentProps<typeof DialogDescriptionPrimitive>) {
  return (
    <DialogDescriptionPrimitive {...props}>
      {typeof children === "string" ? <DialogText>{children}</DialogText> : children}
    </DialogDescriptionPrimitive>
  )
}

export type DialogProps = ComponentProps<typeof DialogPrimitive> & {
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

export function Dialog({
  trigger,
  title,
  description,
  footer,
  closeLabel = "Close",
  children,
  ...props
}: DialogProps) {
  if (
    trigger === undefined &&
    title === undefined &&
    description === undefined &&
    footer === undefined
  ) {
    return <DialogPrimitive {...props}>{children}</DialogPrimitive>
  }

  return (
    <DialogPrimitive {...props}>
      {trigger !== undefined ? (
        <DialogTrigger>{trigger}</DialogTrigger>
      ) : null}
      <DialogBackdrop />
      <DialogContent>
        {title || description ? (
          <div data-slot="stack">
            {title ? (
              <DialogTitle>{title}</DialogTitle>
            ) : null}
            {description ? (
              <DialogDescription>{description}</DialogDescription>
            ) : null}
          </div>
        ) : null}
        {children}
        {footer ? <div data-slot="row">{footer}</div> : null}
        <DialogClose aria-label={closeLabel}>
          <CloseIcon />
        </DialogClose>
      </DialogContent>
    </DialogPrimitive>
  )
}

export {
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTrigger,
}
