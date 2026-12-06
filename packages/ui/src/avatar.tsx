"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Avatar as AvatarPrimitive,
  AvatarFallback,
  AvatarImage,
} from "@ui-sdk/react/avatar"

export type AvatarProps = ComponentProps<typeof AvatarPrimitive> & {
  src?: string
  alt?: string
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
