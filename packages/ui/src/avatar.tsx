"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Avatar as AvatarPrimitive,
  AvatarFallback,
  AvatarImage,
} from "@ui-sdk/react/avatar"

export type AvatarProps = ComponentProps<typeof AvatarPrimitive> & {
  /** 图片地址 */
  src?: string
  /** 图片替代文本 */
  alt?: string
  /** 图片加载失败时的回退内容 */
  fallback?: ReactNode
}

function initials(name?: string) {
  if (!name) return ""
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function Avatar({ src, alt, fallback, children, ...props }: AvatarProps) {
  if (children) {
    return <AvatarPrimitive {...props}>{children}</AvatarPrimitive>
  }

  return (
    <AvatarPrimitive {...props}>
      {src ? <AvatarImage src={src} alt={alt} /> : null}
      <AvatarFallback>{fallback ?? initials(alt)}</AvatarFallback>
    </AvatarPrimitive>
  )
}

export { AvatarFallback, AvatarImage }
