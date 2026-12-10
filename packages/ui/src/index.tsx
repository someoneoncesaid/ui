"use client"

import {
  Drawer as PrimitiveDrawer,
  DrawerBackdrop as PrimitiveDrawerBackdrop,
  DrawerContent as PrimitiveDrawerContent,
  DrawerTitle as PrimitiveDrawerTitle,
  DrawerTrigger as PrimitiveDrawerTrigger,
  DrawerClose as PrimitiveDrawerClose,
} from "@ui-sdk/react/drawer"
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { ButtonGroupHighlight } from "./button-group-highlight"
import { Button, ThemeButton } from "./button"
import { MenuIcon } from "./icons"
import "./theme.css"

export type ThemeTone = "white" | "paper" | "ink" | "klein"

export type ThemeAppearance = "light" | "dark"

export type ThemeCardProps = ComponentProps<"article"> & {
  /** 色调 */
  tone?: ThemeTone
  /** 明暗外观 */
  appearance?: ThemeAppearance
}

export type ButtonGroupProps = ComponentProps<"div"> & {
  /** 排列方向 */
  orientation?: "horizontal" | "vertical"
}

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

function ButtonGroup({
  orientation = "horizontal",
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      {...props}
      data-sink-button-group=""
      data-orientation={orientation}
    >
      <ButtonGroupHighlight />
      {children}
    </div>
  )
}

export { ThemeCard, ButtonGroup }
export { Button, ThemeButton } from "./button"
export type {
  ButtonProps,
  ButtonSize,
  ButtonVariant,
  ThemeButtonProps,
  ThemeButtonSize,
  ThemeButtonVariant,
} from "./button"

export {
  Drawer,
  BottomSheet,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  DrawerHandle,
  BottomSheetBackdrop,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
  BottomSheetTrigger,
  BottomSheetHandle,
} from "./drawer"
export { Input, InputClear, InputGroup } from "./input"
export { Search, SearchField } from "./search"
export { Textarea } from "./textarea"
export {
  Field,
  FieldControl,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "./field"
export { Label } from "./label"
export { Checkbox, CheckboxIndicator } from "./checkbox"
export { CheckboxGroup } from "@ui-sdk/react/checkbox"
export { Radio, RadioGroup, RadioIndicator } from "./radio"
export { Switch, SwitchThumb } from "./switch"
export {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  SelectLabel,
} from "./select"
export {
  SelectClear,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItemText,
  SelectList,
  SelectSeparator,
  SelectStatus,
} from "@ui-sdk/react/select"
export { useAsyncOptions } from "@ui-sdk/react/async-options"
export { Combobox } from "./combobox"
export {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxValue,
} from "@ui-sdk/react/combobox"
export { Autocomplete } from "./autocomplete"
export {
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteSeparator,
  AutocompleteStatus,
} from "@ui-sdk/react/autocomplete"
export { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "./tabs"
export {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "./accordion"
export {
  Collapsible,
  CollapsiblePanel,
  CollapsibleSummary,
  CollapsibleTrigger,
} from "./collapsible"
export { Menu } from "./menu"
export {
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu"
export { Menubar } from "./menubar"
export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "./navigation-menu"
export {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "./toolbar"
export { Toggle, ToggleGroup, ToggleIcon } from "./toggle"
export {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "./segmented-control"
export { Listbox, ListboxItem, ListboxItemIndicator } from "./listbox"
export {
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItemIcon,
  ListboxSeparator,
} from "@ui-sdk/react/listbox"
export { Command, CommandShortcut } from "./command"
export {
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandPage,
  CommandSeparator,
  CommandStatus,
} from "@ui-sdk/react/command"
export {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog"
export {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover"
export {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "./hover-card"
export { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "./tooltip"
export {
  Progress,
  ProgressIndicator,
  ProgressTrack,
  ProgressLabel,
  ProgressValue,
} from "./progress"
export { CalendarTitle, CalendarViewport } from "./calendar-viewport"
export {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  type CalendarValue,
} from "./calendar"
export {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "./date-picker"
export { TimeInput } from "@ui-sdk/react/time-input"
export { TimePicker } from "./time-picker"
export { DateRangePicker } from "./date-range-picker"
export { Rating, RatingItem } from "./rating"
export {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "./slider"
export {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "./meter"
export {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "./pagination"
export {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "./carousel"
export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerContrast,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatchItem,
  ColorPickerSwatches,
} from "./color-picker"
export { formatColor, parseColor, type ColorFormat } from "@ui-sdk/react/color"
export {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "./file-input"
export {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  type ImageCrop,
} from "./image-cropper"
export { cropImage } from "./image-cropper"
export {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "./number-input"
export {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "./otp-input"
export {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "./password-input"
export { Preferences, usePreference } from "./preferences"
export { Resizable, ResizableHandle, ResizablePanel } from "./resizable"
export {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "./scroll-area"
export { SortableDataTable } from "./sortable-data-table"
export { Separator } from "./separator"
export {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "./timeline"
export {
  Toast,
  ToastClose,
  ToastRegion,
  ToastTitle,
  ToastDescription,
  ToastAction,
  createToaster,
} from "./toast"
export {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
} from "./token-input"
export {
  toLabel,
  toText,
  type TokenDeletion,
  type TokenInputValue,
} from "@ui-sdk/react/token-input"
export { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "./tree"
export {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus,
  type TriggerMenuDataItem,
} from "./trigger-menu"
export {
  TriggerMenuHint,
  TriggerMenuItemIcon,
} from "@ui-sdk/react/trigger-menu"
export {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  type WaterfallData,
} from "./waterfall"
export { createAgent } from "@ui-sdk/react/agent"
export { createLocalStorage, createPreference } from "@ui-sdk/core"

export type { InputProps } from "./input"
export type { SearchProps } from "./search"
export type { TextareaProps } from "./textarea"
export type { CheckboxProps } from "./checkbox"
export type { RadioGroupProps, RadioOption } from "./radio"
export type { SwitchProps } from "./switch"
export type { SelectOption, SelectProps } from "./select"
export type { TabItem, TabsProps } from "./tabs"
export type { AccordionItemData, AccordionProps } from "./accordion"
export type { DialogProps } from "./dialog"
export type { AlertDialogProps } from "./alert-dialog"
export type { PopoverProps } from "./popover"
export type { TooltipProps } from "./tooltip"
export type { HoverCardProps } from "./hover-card"
export type { DrawerProps } from "./drawer"
export type { AvatarProps } from "./avatar"
export type { CollapsibleProps } from "./collapsible"
export type { ListboxProps, ListboxOption } from "./listbox"
export type {
  SegmentedControlProps,
  SegmentedControlOption,
} from "./segmented-control"
export type { SliderProps } from "./slider"
export type { ProgressProps } from "./progress"
export type { MeterProps } from "./meter"
export type { NumberInputProps } from "./number-input"
export type { PasswordInputProps } from "./password-input"
export type { OTPInputProps } from "./otp-input"
export type { RatingProps } from "./rating"
export type { CarouselProps } from "./carousel"
export type { PaginationProps } from "./pagination"
export type { LabelProps } from "./label"
export type { SeparatorProps } from "./separator"
export type { ToggleGroupProps, ToggleGroupItem, ToggleProps } from "./toggle"
export type { ScrollAreaProps } from "./scroll-area"
export type {
  DataColumn,
  SortDirection,
  SortState,
  SortableDataTableProps,
} from "./sortable-data-table"
export type { TimelineEntry, TimelineProps } from "./timeline"
export type { FileInputProps } from "./file-input"
export type { AutocompleteProps } from "./autocomplete"
export type { ComboboxProps } from "./combobox"
export type { CommandProps, CommandData } from "./command"
export type { MenuProps, MenuData } from "./menu"
export type { MenubarProps, MenubarMenu } from "./menubar"
export type { TreeProps, TreeItemData } from "./tree"
export type { TriggerMenuProps } from "./trigger-menu"
export type { TokenInputProps } from "./token-input"
export type { CalendarProps } from "./calendar"
export type { DatePickerProps } from "./date-picker"
export type { DateRangePickerProps } from "./date-range-picker"
export type { TimePickerProps } from "./time-picker"
export type { WaterfallProps } from "./waterfall"

export type ThemeRootProps = ComponentProps<"div"> & {
  /** 色调 */
  tone?: ThemeTone
  /** 明暗外观 */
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
        data-collapsed={sidebar?.collapsed || undefined}
      >
        {sidebar && (
          <div data-theme-part="app-sidebar-bar">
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
          </div>
        )}
        {navigation}
      </aside>
      <div data-theme-part="app-workspace">
        <header data-theme-part="app-header">
          <PrimitiveDrawer side="left" open={open} onOpenChange={setOpen}>
            <PrimitiveDrawerTrigger
              data-theme-part="navigation-trigger"
              aria-label="菜单"
            >
              <MenuIcon />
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
export { Avatar, AvatarImage, AvatarFallback } from "./avatar"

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
