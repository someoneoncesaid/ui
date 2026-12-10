"use client"

import type { ReactNode } from "react"
import {
  Check,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import {
  AppShell,
  Inline,
  Input,
  InputGroup,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  PageHeader,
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
    <Inline toolbar className={className}>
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
    </Inline>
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
      <PageHeader title={title} description={description} />
      {actions !== undefined ? <Inline>{actions}</Inline> : null}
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
  return (
    <AppShell
      sidebar={{
        collapsed,
        onToggle,
        icon:
          toggleIcon ??
          (collapsed ? (
            <PanelLeftOpen aria-hidden="true" data-mirror="" strokeWidth={3} />
          ) : (
            <PanelLeftClose aria-hidden="true" data-mirror="" strokeWidth={3} />
          )),
      }}
      navigation={navigation}
      header={
        <ScreenHeader
          title={title}
          description={description}
          actions={actions}
        />
      }
    >
      {children}
    </AppShell>
  )
}
