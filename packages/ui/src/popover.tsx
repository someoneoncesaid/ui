"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Popover as PopoverPrimitive,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover"

export type PopoverProps = ComponentProps<typeof PopoverPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 标题 */
  title?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 底部操作区 */
  footer?: ReactNode
}

export function Popover({
  trigger,
  title,
  description,
  footer,
  children,
  ...props
}: PopoverProps) {
  if (
    trigger === undefined &&
    title === undefined &&
    description === undefined &&
    footer === undefined
  ) {
    return <PopoverPrimitive {...props}>{children}</PopoverPrimitive>
  }

  return (
    <PopoverPrimitive {...props}>
      {trigger !== undefined ? (
        <PopoverTrigger>{trigger}</PopoverTrigger>
      ) : null}
      <PopoverContent>
        {title || description ? (
          <div data-slot="stack">
            {title ? <PopoverTitle>{title}</PopoverTitle> : null}
            {description ? (
              <PopoverDescription>{description}</PopoverDescription>
            ) : null}
          </div>
        ) : null}
        {children}
        {footer ? <div data-slot="row">{footer}</div> : null}
      </PopoverContent>
    </PopoverPrimitive>
  )
}

export {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
}
