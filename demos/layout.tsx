"use client"

import type { ComponentProps, ReactNode } from "react"
import { Button } from "@oncesaid/ui"

/**
 * Demo-local layout primitives. These used to be exported from
 * `@oncesaid/ui`; they only existed to compose the admin workspace demo
 * (and a few sortable-table demo cells), so they now live with the demos.
 * The published package keeps only the original components — demos use
 * those plus these local helpers. Styles are in `./layout.css`, loaded by
 * `demos/styles.ts` (and directly by the admin demo).
 */

export function Stack({
  gap = "md",
  ...props
}: ComponentProps<"div"> & { gap?: "sm" | "md" | "lg" }) {
  return <div {...props} data-theme-part="stack" data-gap={gap} />
}

export function Inline({
  justify = "start",
  toolbar = false,
  ...props
}: ComponentProps<"div"> & {
  justify?: "start" | "between" | "end"
  /** 工具栏模式：输入框和下拉在行内保持合理宽度，空间不足时换行。 */
  toolbar?: boolean
}) {
  return (
    <div
      {...props}
      data-theme-part="inline"
      data-justify={justify}
      data-toolbar={toolbar ? "" : undefined}
    />
  )
}

export function Grid({
  columns = 2,
  ...props
}: ComponentProps<"div"> & { columns?: 2 | 3 | 4 }) {
  return <div {...props} data-theme-part="grid" data-columns={columns} />
}

export function Panel({
  title,
  description,
  actions,
  footer,
  children,
  ...props
}: ComponentProps<"section"> & {
  title?: string
  description?: string
  actions?: ReactNode
  footer?: ReactNode
}) {
  return (
    <section {...props} data-theme-part="panel">
      {(title || actions) && (
        <header data-theme-part="panel-header">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div data-theme-part="panel-body">{children}</div>
      {footer && <footer data-theme-part="panel-footer">{footer}</footer>}
    </section>
  )
}

export function NavigationItem({
  active = false,
  icon,
  children,
  ...props
}: ComponentProps<typeof Button> & { active?: boolean; icon?: ReactNode }) {
  return (
    <Button
      {...props}
      variant="ghost"
      data-theme-part="navigation-item"
      aria-current={active ? "page" : undefined}
    >
      {(state) => (
        <>
          {icon}
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </Button>
  )
}

export function Stat({
  label,
  value,
  description,
}: {
  label: string
  value: ReactNode
  description?: string
}) {
  return (
    <section data-theme-part="stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {description && <small>{description}</small>}
    </section>
  )
}

export function Badge({
  tone = "neutral",
  ...props
}: ComponentProps<"span"> & {
  tone?: "neutral" | "info" | "success" | "warning"
}) {
  return <span {...props} data-theme-part="badge" data-tone={tone} />
}

export function Text({
  tone = "default",
  size = "md",
  ...props
}: ComponentProps<"span"> & {
  tone?: "default" | "muted"
  size?: "sm" | "md"
}) {
  return (
    <span {...props} data-theme-part="text" data-tone={tone} data-size={size} />
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div data-theme-part="empty-state">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}
