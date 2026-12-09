"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  AlertDialog as AlertDialogPrimitive,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog"
import { DialogText } from "./dialog-text"

export type AlertDialogProps = ComponentProps<
  typeof AlertDialogPrimitive
> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 标题 */
  title?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 底部操作区 */
  footer?: ReactNode
}

export function AlertDialog({
  trigger,
  title,
  description,
  footer,
  children,
  ...props
}: AlertDialogProps) {
  if (
    trigger === undefined &&
    title === undefined &&
    description === undefined &&
    footer === undefined
  ) {
    return (
      <AlertDialogPrimitive {...props}>{children}</AlertDialogPrimitive>
    )
  }

  return (
    <AlertDialogPrimitive {...props}>
      {trigger !== undefined ? (
        <AlertDialogTrigger>{trigger}</AlertDialogTrigger>
      ) : null}
      <AlertDialogBackdrop />
      <AlertDialogContent>
        {title || description ? (
          <div data-slot="stack">
            {title ? (
              <AlertDialogTitle>
                  <DialogText>{title}</DialogText>
              </AlertDialogTitle>
            ) : null}
            {description ? (
              <AlertDialogDescription>
                <DialogText>{description}</DialogText>
              </AlertDialogDescription>
            ) : null}
          </div>
        ) : null}
        {children}
        {footer ? <div data-slot="row">{footer}</div> : null}
      </AlertDialogContent>
    </AlertDialogPrimitive>
  )
}

export {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
}
