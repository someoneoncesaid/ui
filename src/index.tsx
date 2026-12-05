"use client"

import { Button } from "@ui-sdk/react/button"
import {
  Drawer as PrimitiveDrawer,
  DrawerBackdrop as PrimitiveDrawerBackdrop,
  DrawerContent as PrimitiveDrawerContent,
  DrawerTitle as PrimitiveDrawerTitle,
  DrawerTrigger as PrimitiveDrawerTrigger,
  DrawerClose as PrimitiveDrawerClose,
} from "@ui-sdk/react/drawer"
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import "./theme.css"

export type ThemeTone =
  "white" | "paper" | "ink" | "blueprint" | "signal" | "sage" | "sky" | "butter"

export type ThemeAppearance = "light" | "dark"
export type ThemeButtonVariant = "primary" | "secondary" | "ghost" | "danger"
export type ThemeButtonSize = "sm" | "md" | "lg"

export type ThemeCardProps = ComponentProps<"article"> & {
  tone?: ThemeTone
  appearance?: ThemeAppearance
}

export type ThemeButtonProps = ComponentProps<typeof Button> & {
  variant?: ThemeButtonVariant
  size?: ThemeButtonSize
}

export type ButtonGroupProps = ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}

const buttonVariants = {
  primary: "solid",
  secondary: "secondary",
  ghost: "ghost",
  danger: "destructive",
} as const

function ThemeCard({ tone = "white", appearance, ...props }: ThemeCardProps) {
  return (
    <article
      {...props}
      data-sink-theme=""
      data-theme-components=""
      data-tone={tone}
      data-appearance={appearance}
    />
  )
}

function setButtonPressDepth(element: HTMLElement) {
  const width = element.offsetWidth
  element.style.setProperty(
    "--measured-press-scale",
    String(width > 220 ? 0.985 : width <= 48 ? 0.96 : 0.97)
  )
}

function ThemeButton({
  variant = "primary",
  size = "md",
  onPointerDown,
  onKeyDown,
  ...props
}: ThemeButtonProps) {
  return (
    <Button
      {...props}
      data-sink-button=""
      data-variant={buttonVariants[variant]}
      data-size={size}
      onPointerDown={(event) => {
        setButtonPressDepth(event.currentTarget)
        onPointerDown?.(event)
      }}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          setButtonPressDepth(event.currentTarget)
        }
        onKeyDown?.(event)
      }}
    />
  )
}

function ButtonGroup({
  orientation = "horizontal",
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      {...props}
      data-sink-button-group=""
      data-orientation={orientation}
    />
  )
}

export { ThemeCard, ThemeButton, ButtonGroup }

function Drawer({
  side = "right",
  ...props
}: ComponentProps<typeof PrimitiveDrawer>) {
  return <PrimitiveDrawer {...props} side={side} />
}

function BottomSheet({
  side = "bottom",
  ...props
}: ComponentProps<typeof PrimitiveDrawer>) {
  return <PrimitiveDrawer {...props} side={side} />
}

export { Button, Drawer, BottomSheet }
export { Input, InputClear } from "@ui-sdk/react/input"
export { Textarea } from "@ui-sdk/react/textarea"
export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@ui-sdk/react/field"
export { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox"
export {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  SelectLabel,
} from "@ui-sdk/react/select"
export { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
export {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu"
export {
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  DrawerHandle,
} from "@ui-sdk/react/drawer"
export {
  DrawerBackdrop as BottomSheetBackdrop,
  DrawerClose as BottomSheetClose,
  DrawerContent as BottomSheetContent,
  DrawerDescription as BottomSheetDescription,
  DrawerTitle as BottomSheetTitle,
  DrawerTrigger as BottomSheetTrigger,
  DrawerHandle as BottomSheetHandle,
} from "@ui-sdk/react/drawer"
export {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog"
export {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
export {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  PopoverClose,
} from "@ui-sdk/react/popover"
export { Switch, SwitchThumb } from "@ui-sdk/react/switch"
export {
  Progress,
  ProgressIndicator,
  ProgressTrack,
  ProgressLabel,
  ProgressValue,
} from "@ui-sdk/react/progress"
export {
  Toast,
  ToastClose,
  ToastRegion,
  ToastTitle,
  ToastDescription,
  ToastAction,
  createToaster,
} from "@ui-sdk/react/toast"
export { createAgent } from "@ui-sdk/react/agent"

export type ThemeRootProps = ComponentProps<"div"> & {
  tone?: ThemeTone
  appearance?: ThemeAppearance
}

function ThemeRoot({ tone = "white", appearance, ...props }: ThemeRootProps) {
  return (
    <div
      {...props}
      data-sink-theme=""
      data-theme-components=""
      data-theme-root=""
      data-tone={tone}
      data-appearance={appearance}
    />
  )
}

function AppShell({
  navigation,
  sidebar,
  header,
  children,
  ...props
}: ComponentProps<"div"> & {
  navigation: ReactNode
  sidebar?: { collapsed: boolean; onToggle: () => void; icon: ReactNode }
  header?: ReactNode
}) {
  const sidebarId = useId()
  const toggleLabel = sidebar?.collapsed ? "展开侧栏" : "折叠侧栏"
  const [open, setOpen] = useState(false)
  return (
    <div {...props} data-theme-part="app-shell">
      <aside
        id={sidebarId}
        data-theme-part="app-sidebar"
        inert={sidebar?.collapsed}
        data-collapsed={sidebar?.collapsed || undefined}
      >
        {navigation}
      </aside>
      <div data-theme-part="app-workspace">
        <header data-theme-part="app-header">
          {sidebar && (
            <ThemeButton
              variant="ghost"
              size="sm"
              data-theme-part="sidebar-toggle"
              aria-label={toggleLabel}
              title={toggleLabel}
              aria-expanded={!sidebar.collapsed}
              aria-controls={sidebarId}
              onClick={sidebar.onToggle}
            >
              {sidebar.icon}
            </ThemeButton>
          )}
          <PrimitiveDrawer side="left" open={open} onOpenChange={setOpen}>
            <PrimitiveDrawerTrigger data-theme-part="navigation-trigger">
              菜单
            </PrimitiveDrawerTrigger>
            <PrimitiveDrawerBackdrop />
            <PrimitiveDrawerContent
              data-theme-part="mobile-navigation"
              onClick={(event) => {
                if (
                  event.target instanceof Element &&
                  event.target.closest('[data-theme-part="navigation-item"]')
                )
                  setOpen(false)
              }}
            >
              <Inline justify="between">
                <PrimitiveDrawerTitle>工作区导航</PrimitiveDrawerTitle>
                <PrimitiveDrawerClose>关闭</PrimitiveDrawerClose>
              </Inline>
              {navigation}
            </PrimitiveDrawerContent>
          </PrimitiveDrawer>
          {header}
        </header>
        <main data-theme-part="app-main">{children}</main>
      </div>
    </div>
  )
}

function Stack({
  gap = "md",
  ...props
}: ComponentProps<"div"> & { gap?: "sm" | "md" | "lg" }) {
  return <div {...props} data-theme-part="stack" data-gap={gap} />
}

function Inline({
  justify = "start",
  ...props
}: ComponentProps<"div"> & { justify?: "start" | "between" | "end" }) {
  return <div {...props} data-theme-part="inline" data-justify={justify} />
}

function Grid({
  columns = 2,
  ...props
}: ComponentProps<"div"> & { columns?: 2 | 3 | 4 }) {
  return <div {...props} data-theme-part="grid" data-columns={columns} />
}

function Panel({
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

function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div data-theme-part="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions}
    </div>
  )
}

function NavigationItem({
  active = false,
  icon,
  children,
  ...props
}: ComponentProps<typeof Button> & { active?: boolean; icon?: ReactNode }) {
  return (
    <Button
      {...props}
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

function Stat({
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

function Badge({
  tone = "neutral",
  ...props
}: ComponentProps<"span"> & {
  tone?: "neutral" | "info" | "success" | "warning"
}) {
  return <span {...props} data-theme-part="badge" data-tone={tone} />
}

function Text({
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

function Table({ children, ...props }: ComponentProps<"table">) {
  return (
    <div data-theme-part="table-scroll">
      <table {...props} data-theme-part="table">
        {children}
      </table>
    </div>
  )
}

function EmptyState({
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

export {
  ThemeRoot,
  AppShell,
  Stack,
  Inline,
  Grid,
  Panel,
  PageHeader,
  NavigationItem,
  Stat,
  Badge,
  Text,
  Table,
  EmptyState,
}
export { Avatar, AvatarImage, AvatarFallback } from "@ui-sdk/react/avatar"

function DrawerHeader(props: ComponentProps<"div">) {
  return <div {...props} data-slot="drawer-header" />
}
function DrawerBody(props: ComponentProps<"div">) {
  return <div {...props} data-slot="drawer-body" />
}
function DrawerFooter(props: ComponentProps<"div">) {
  return <div {...props} data-slot="drawer-footer" />
}
function DrawerForm(props: ComponentProps<"form">) {
  return <form {...props} data-theme-part="drawer-form" />
}
export { DrawerHeader, DrawerBody, DrawerFooter, DrawerForm }
