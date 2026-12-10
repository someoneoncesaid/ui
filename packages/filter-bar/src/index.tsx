"use client"

import { useId, useState, type ReactNode } from "react"
import {
  Check,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  Input,
  InputGroup,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  ThemeButton,
} from "@oncesaid/ui"

export type FilterOption = string

export type FilterConfig = {
  key: string
  label: string
  icon?: ReactNode
  value: string
  options: readonly FilterOption[]
  onChange: (value: string) => void
}

export type SearchFilterBarProps = {
  search: {
    value: string
    onChange: (value: string) => void
    label?: string
    placeholder?: string
    icon?: ReactNode
  }
  filters: readonly FilterConfig[]
  className?: string
}

export type FilterMenuProps = Omit<FilterConfig, "key">

export function FilterMenu({
  label,
  icon,
  value,
  options,
  onChange,
}: FilterMenuProps) {
  return (
    <Menu onAction={(next) => onChange(next)}>
      <MenuTrigger
        aria-label={label}
        render={<ThemeButton variant="secondary" size="sm" />}
      >
        {icon}
        {value}
        <ChevronDown aria-hidden="true" strokeWidth={3} />
      </MenuTrigger>
      <MenuContent>
        {options.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
            {option === value ? <Check aria-hidden="true" strokeWidth={2.25} /> : null}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}

export function SearchFilterBar({
  search,
  filters,
  className,
}: SearchFilterBarProps) {
  return (
    <div data-theme-part="inline" data-toolbar="" className={className}>
      <InputGroup>
        {search.icon ? <span>{search.icon}</span> : null}
        <Input
          aria-label={search.label ?? "搜索"}
          value={search.value}
          placeholder={search.placeholder}
          onValueChange={search.onChange}
        />
      </InputGroup>
      {filters.map(({ key, ...filter }) => (
        <FilterMenu key={key} {...filter} />
      ))}
    </div>
  )
}

export type ScreenHeaderProps = {
  title: string
  description?: string
  actions?: ReactNode
}

export function ScreenHeader({
  title,
  description,
  actions,
}: ScreenHeaderProps) {
  return (
    <>
      <div data-theme-part="page-header">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {actions !== undefined ? (
        <div data-theme-part="inline">{actions}</div>
      ) : null}
    </>
  )
}

export type ScreenShellProps = {
  title: string
  description?: string
  actions?: ReactNode
  navigation: ReactNode
  collapsed: boolean
  onToggle: () => void
  toggleIcon?: ReactNode
  children: ReactNode
}

function MenuGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M3 5 H13 M3 8 H13 M3 11 H13"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ScreenShell({
  title,
  description,
  actions,
  navigation,
  collapsed,
  onToggle,
  toggleIcon,
  children,
}: ScreenShellProps) {
  const sidebarId = useId()
  const toggleLabel = collapsed ? "展开侧栏" : "折叠侧栏"
  const [open, setOpen] = useState(false)
  return (
    <div data-theme-part="app-shell">
      <aside
        id={sidebarId}
        data-theme-part="app-sidebar"
        data-collapsed={collapsed || undefined}
      >
        <div data-theme-part="app-sidebar-bar">
          <ThemeButton
            variant="ghost"
            size="sm"
            data-theme-part="sidebar-toggle"
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!collapsed}
            aria-controls={sidebarId}
            onClick={onToggle}
          >
            {toggleIcon ??
              (collapsed ? (
                <PanelLeftOpen aria-hidden="true" data-mirror="" strokeWidth={3} />
              ) : (
                <PanelLeftClose aria-hidden="true" data-mirror="" strokeWidth={3} />
              ))}
          </ThemeButton>
        </div>
        {navigation}
      </aside>
      <div data-theme-part="app-workspace">
        <header data-theme-part="app-header">
          <Drawer side="left" open={open} onOpenChange={setOpen}>
            <DrawerTrigger
              data-theme-part="navigation-trigger"
              aria-label="菜单"
            >
              <MenuGlyph />
            </DrawerTrigger>
            <DrawerBackdrop />
            <DrawerContent
              data-theme-part="mobile-navigation"
              onClick={(event) => {
                if (
                  event.target instanceof Element &&
                  event.target.closest('[data-theme-part="navigation-item"]')
                )
                  setOpen(false)
              }}
            >
              <div data-theme-part="inline" data-justify="between">
                <DrawerTitle>工作区导航</DrawerTitle>
                <DrawerClose>关闭</DrawerClose>
              </div>
              {navigation}
            </DrawerContent>
          </Drawer>
          <ScreenHeader
            title={title}
            description={description}
            actions={actions}
          />
        </header>
        <main data-theme-part="app-main">{children}</main>
      </div>
    </div>
  )
}
