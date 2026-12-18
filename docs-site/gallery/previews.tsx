"use client"

import { useEffect, useState } from "react"
import type { ComponentType } from "react"
import {
  Accordion,
  Alert,
  AlertDialog,
  AlertDialogClose,
  Autocomplete,
  Avatar,
  BottomSheet,
  BottomSheetClose,
  Button,
  ButtonGroup,
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  Carousel,
  Checkbox,
  Collapsible,
  ColorPicker,
  ColorPickerSwatch,
  ColorPickerSwatchItem,
  ColorPickerSwatches,
  Combobox,
  Command,
  DatePicker,
  DateRangePicker,
  Dialog,
  DialogClose,
  Drawer,
  DrawerClose,
  Field,
  FieldDescription,
  FieldLabel,
  FileInput,
  HoverCard,
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  Input,
  Label,
  Listbox,
  Menu,
  Menubar,
  Meter,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
  NumberInput,
  OTPInput,
  Pagination,
  PasswordInput,
  Popover,
  PopoverClose,
  Preferences,
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  RadioGroup,
  Rating,
  Resizable,
  ResizableHandle,
  ResizablePanel,
  ScrollArea,
  Search,
  SegmentedControl,
  Select,
  SortableDataTable,
  Separator,
  Slider,
  Switch,
  Tabs,
  Textarea,
  TimePicker,
  Timeline,
  Toast,
  ToastAction,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  Toggle,
  ToggleGroup,
  ToggleIcon,
  TokenInput,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  Tree,
  TriggerMenu,
  Waterfall,
  ThemeButton,
  ThemeSwitch,
  createLocalStorage,
  createPreference,
  createToaster,
  usePreference,
} from "@oncesaid/ui"
import {
  BoldIcon,
  BookmarkIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ItalicIcon,
  LinkIcon,
  StarIcon,
  UnderlineIcon,
} from "lucide-react"

export type GalleryItem = {
  slug: string
  name: string
  description: string
  Preview: ComponentType
  /** Demo namespace, for components with demo-specific layout styles. */
  example?: string
  wide?: boolean
  tall?: boolean
}

export type GalleryGroup = {
  label: string
  items: GalleryItem[]
}

/* ─── 基础组件 ─── */

function ButtonPreview() {
  return (
    <div data-slot="row">
      <ThemeButton>保存更改</ThemeButton>
      <ThemeButton variant="secondary">取消</ThemeButton>
      <ThemeButton variant="ghost">稍后</ThemeButton>
    </div>
  )
}

function ButtonGroupPreview() {
  return (
    <ButtonGroup aria-label="文档操作">
      <ThemeButton size="sm" variant="secondary">
        编辑
      </ThemeButton>
      <ThemeButton size="sm" variant="secondary">
        复制
      </ThemeButton>
      <ThemeButton size="sm" variant="secondary">
        归档
      </ThemeButton>
    </ButtonGroup>
  )
}

function LabelPreview() {
  return (
    <div data-slot="stack">
      <Label htmlFor="gallery-label-input">Email address</Label>
      <Input id="gallery-label-input" placeholder="you@example.com" />
    </div>
  )
}

function AvatarPreview() {
  return (
    <div data-slot="row">
      <Avatar fallback="HG" aria-label="Hollis Grant" />
      <Avatar fallback="IM" aria-label="Inès Moreau" />
      <Avatar fallback="KM" aria-label="Kofi Mensah" />
    </div>
  )
}

function SeparatorPreview() {
  return (
    <div data-slot="stack" style={{ width: "min(260px, 100%)" }}>
      <div data-slot="stack" style={{ gap: 2 }}>
        <strong>Hollis Grant</strong>
        <span data-slot="hint">hollis@example.com</span>
      </div>
      <Separator />
      <span data-slot="hint">Designs billing and onboarding flows.</span>
    </div>
  )
}

/* ─── 表单输入 ─── */

function FieldPreview() {
  return (
    <Field>
      <FieldLabel>Username</FieldLabel>
      <Input placeholder="hollis" />
      <FieldDescription>Choose a unique username.</FieldDescription>
    </Field>
  )
}

function InputPreview() {
  return (
    <Input
      label="Website"
      prefix="https://"
      placeholder="example.com"
      defaultValue="hollisgrant.com"
    />
  )
}

function SearchPreview() {
  return (
    <Search
      label="Search projects"
      placeholder="Search projects and docs…"
      defaultValue="design tokens"
    />
  )
}

function TextareaPreview() {
  return <Textarea label="Message" placeholder="Type your message here…" />
}

function NumberInputPreview() {
  return <NumberInput label="Quantity" defaultValue={2} min={1} />
}

function PasswordInputPreview() {
  return (
    <PasswordInput
      label="Password"
      defaultValue="correct horse"
      description="Use at least 8 characters."
    />
  )
}

function OtpInputPreview() {
  return <OTPInput label="Verification code" length={6} />
}

const fruits = ["Apple", "Apricot", "Banana", "Blueberry", "Mango"]

function AutocompletePreview() {
  return (
    <Autocomplete label="Favorite fruit" placeholder="e.g. Mango" items={fruits} />
  )
}

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
]

function ComboboxPreview() {
  return (
    <Combobox
      label="Framework"
      placeholder="Select a framework"
      items={frameworks}
    />
  )
}

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
]

function SelectPreview() {
  return (
    <Select
      label="Role"
      placeholder="Select a role"
      options={roles}
      defaultValue="editor"
    />
  )
}

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
]

function TokenInputPreview() {
  return (
    <TokenInput
      label="Message"
      placeholder="Type @ to mention someone…"
      triggers={[{ char: "@", type: "mention", items: people }]}
    />
  )
}

function FileInputPreview() {
  return (
    <FileInput
      dropLabel="Drag and drop files here"
      triggerLabel="Browse Files"
    />
  )
}

const presets = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#0ea5e9", "#6366f1"]

function ColorPickerPreview() {
  return (
    <ColorPicker defaultValue="#0ea5e9" aria-label="Brand color">
      <div data-slot="row">
        <ColorPickerSwatch />
        <ColorPickerSwatches aria-label="Presets">
          {presets.map((preset) => (
            <ColorPickerSwatchItem key={preset} value={preset} />
          ))}
        </ColorPickerSwatches>
      </div>
    </ColorPicker>
  )
}

function SliderPreview() {
  return <Slider label="Volume" defaultValue={75} showValue />
}

function RatingPreview() {
  return (
    <Rating
      label="Rate your experience"
      aria-label="Rate your experience"
      defaultValue={3}
      showValue
    />
  )
}

/* ─── 选择与切换 ─── */

function CheckboxPreview() {
  return (
    <div data-slot="stack">
      <Checkbox label="Accept terms and conditions" defaultChecked />
      <Checkbox label="Email me product updates" />
      <Checkbox label="Unavailable option" disabled />
    </div>
  )
}

const speeds = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" },
]

function RadioPreview() {
  return (
    <RadioGroup label="Shipping speed" defaultValue="express" options={speeds} />
  )
}

function SwitchPreview() {
  return <Switch label="Airplane mode" defaultChecked />
}

function TogglePreview() {
  return (
    <div data-slot="stack">
      <Toggle aria-label="Star" defaultPressed>
        <ToggleIcon data-variant="fill">
          <StarIcon />
        </ToggleIcon>
      </Toggle>
      <ToggleGroup
        multiple
        defaultValue={["bold"]}
        aria-label="Text formatting"
        items={[
          { value: "bold", ariaLabel: "bold", icon: <BoldIcon /> },
          { value: "italic", ariaLabel: "italic", icon: <ItalicIcon /> },
          { value: "underline", ariaLabel: "underline", icon: <UnderlineIcon /> },
        ]}
      />
    </div>
  )
}

function SegmentedControlPreview() {
  return (
    <SegmentedControl
      defaultValue="list"
      aria-label="View"
      options={[
        { value: "list", label: "List" },
        { value: "grid", label: "Grid" },
        { value: "board", label: "Board" },
      ]}
    />
  )
}

function ThemeSwitchPreview() {
  return <ThemeSwitch aria-label="外观模式" defaultValue="light" />
}

const galleryView = createPreference({
  values: ["list", "grid"],
  defaultValue: "list",
  attribute: "data-view",
  storage: createLocalStorage("oncesaid-ui-gallery-view"),
})

const files = [
  { name: "Q3 roadmap.pdf", detail: "2.4 MB" },
  { name: "Launch checklist.md", detail: "12 KB" },
  { name: "Brand assets.zip", detail: "18 MB" },
]

function PreferencesPreview() {
  const { value } = usePreference(galleryView)

  return (
    <Preferences preferences={[galleryView]}>
      <div data-slot="stack" style={{ width: "min(240px, 100%)" }}>
        <div data-slot="row" role="group" aria-label="View">
          <Button
            size="sm"
            variant={value === "list" ? "primary" : "secondary"}
          >
            List
          </Button>
          <Button
            size="sm"
            variant={value === "grid" ? "primary" : "secondary"}
          >
            Grid
          </Button>
        </div>
        <ul className="ui-gallery__files">
          {files.map((file) => (
            <li key={file.name}>
              <span>{file.name}</span>
              <span data-slot="hint">{file.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </Preferences>
  )
}

/* ─── 日期与时间 ─── */

function TimePickerPreview() {
  return <TimePicker label="会议时间" defaultValue="09:30" />
}

function DatePickerPreview() {
  return <DatePicker label="Start date" defaultValue="2026-12-04" />
}

function CalendarPreview() {
  return (
    <Calendar
      className="ui-gallery__calendar"
      defaultValue="2026-12-07"
      defaultMonth="2026-12"
      fixedWeeks
      weekdayFormat="narrow"
    >
      <div data-slot="row">
        <CalendarHeading />
        <CalendarPrevious aria-label="Previous month">
          <ChevronLeftIcon aria-hidden="true" />
        </CalendarPrevious>
        <CalendarNext aria-label="Next month">
          <ChevronRightIcon aria-hidden="true" />
        </CalendarNext>
      </div>
      <CalendarGrid>
        <CalendarWeekdays>
          {(index) => <CalendarWeekday index={index} />}
        </CalendarWeekdays>
        <CalendarWeeks>
          {(cell) => (
            <CalendarDay value={cell.date}>
              <span data-slot="calendar-number">
                {Number(cell.date.slice(-2))}
              </span>
            </CalendarDay>
          )}
        </CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  )
}

function DateRangePickerPreview() {
  return (
    <DateRangePicker
      label="Travel dates"
      defaultValue={["2026-12-12", "2026-12-18"]}
    />
  )
}

/* ─── 导航与菜单 ─── */

function NavigationMenuPreview() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="start">
          <NavigationMenuTrigger>
            Getting started
            <ChevronDownIcon aria-hidden="true" />
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul>
              <li>
                <NavigationMenuLink href="#">
                  <span>Introduction</span>
                  <span data-slot="hint">
                    Unstyled components with one core for every framework.
                  </span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <span>Installation</span>
                  <span data-slot="hint">Render your first part.</span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="docs">
          <NavigationMenuLink href="#">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={8} />
    </NavigationMenu>
  )
}

function MenuPreview() {
  return (
    <Menu
      trigger="Open Menu"
      items={[
        {
          type: "group",
          label: "Project",
          items: [
            { value: "overview", label: "Overview" },
            { value: "members", label: "Members" },
            { value: "settings", label: "Settings" },
          ],
        },
      ]}
    />
  )
}

function MenubarPreview() {
  return (
    <Menubar
      menus={[
        {
          label: "File",
          items: [
            { value: "new", label: "New Document", shortcut: "mod+n" },
            { value: "open", label: "Open…", shortcut: "mod+o" },
          ],
        },
        {
          label: "Edit",
          items: [
            { value: "undo", label: "Undo", shortcut: "mod+z" },
            { value: "redo", label: "Redo", shortcut: "mod+shift+z" },
          ],
        },
      ]}
    />
  )
}

function CommandPreview() {
  return (
    <Command
      label="Search commands"
      placeholder="Type a command or search…"
      items={[
        {
          type: "group",
          label: "Suggestions",
          items: [
            { value: "calendar", label: "Calendar" },
            { value: "emoji", label: "Search Emoji" },
            { value: "calculator", label: "Calculator", disabled: true },
          ],
        },
        {
          type: "group",
          label: "Settings",
          items: [
            { value: "profile", label: "Profile", shortcut: "mod+p" },
            { value: "billing", label: "Billing", shortcut: "mod+b" },
          ],
        },
      ]}
    />
  )
}

function TriggerMenuPreview() {
  return (
    <TriggerMenu
      label="Message"
      placeholder="Type @ to mention someone…"
      triggers={[{ char: "@", type: "mention", items: people }]}
    />
  )
}

function ToolbarPreview() {
  return (
    <Toolbar aria-label="Formatting">
      <Toggle aria-label="Bold" defaultPressed>
        <ToggleIcon>
          <BoldIcon />
        </ToggleIcon>
      </Toggle>
      <Toggle aria-label="Italic">
        <ToggleIcon>
          <ItalicIcon />
        </ToggleIcon>
      </Toggle>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Insert link">
        <LinkIcon aria-hidden="true" />
      </ToolbarButton>
    </Toolbar>
  )
}

function TabsPreview() {
  return (
    <Tabs
      defaultValue="account"
      label="Settings"
      items={[
        {
          value: "account",
          label: "Account",
          content:
            "Update your name, email address and profile photo. Your team sees changes right away.",
        },
        {
          value: "password",
          label: "Password",
          content: "Choose a new password. You stay signed in on this device.",
        },
      ]}
    />
  )
}

function PaginationPreview() {
  return <Pagination pageCount={5} />
}

/* ─── 弹层与反馈 ─── */

function AlertPreview() {
  return (
    <div data-slot="stack" style={{ width: "min(420px, 100%)" }}>
      <Alert
        tone="warning"
        title="Another window updated this document"
        actions={
          <ThemeButton size="sm" variant="secondary">
            Load latest
          </ThemeButton>
        }
      >
        Your draft is still here. Copy it before loading the latest version.
      </Alert>
    </div>
  )
}

function DialogPreview() {
  return (
    <Dialog
      trigger="Share"
      title="Share link"
      description="Anyone with this link will be able to view this."
      footer={
        <>
          <DialogClose>Cancel</DialogClose>
          <DialogClose data-variant="solid">Done</DialogClose>
        </>
      }
    >
      <Input label="Link" readOnly defaultValue="https://example.com/project" />
    </Dialog>
  )
}

function AlertDialogPreview() {
  return (
    <AlertDialog
      trigger="Delete Project"
      title="Delete this project?"
      description="This permanently deletes the project, its files and its deployment history for everyone on your team."
      footer={
        <>
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialogClose data-variant="solid" value="confirm">
            Delete
          </AlertDialogClose>
        </>
      }
    />
  )
}

function DrawerPreview() {
  return (
    <Drawer
      trigger="Open Drawer"
      title="Edit profile"
      description="Update your profile details."
      footer={
        <>
          <DrawerClose>Cancel</DrawerClose>
          <DrawerClose data-variant="solid" value="save">
            Save changes
          </DrawerClose>
        </>
      }
    >
      <Input label="Name" defaultValue="Alex Morgan" />
    </Drawer>
  )
}

function BottomSheetPreview() {
  return (
    <BottomSheet
      trigger="Open Bottom Sheet"
      title="Move goal"
      description="Set your daily activity goal."
      footer={
        <BottomSheetClose data-variant="solid" value="submit">
          Set Goal
        </BottomSheetClose>
      }
    >
      <div data-slot="stack">
        <strong>350</strong>
        <span data-slot="hint">Calories/day</span>
      </div>
    </BottomSheet>
  )
}

function PopoverPreview() {
  return (
    <Popover
      trigger="Share"
      title="Share this document"
      description="Anyone with the link can view it."
      footer={
        <>
          <PopoverClose>Cancel</PopoverClose>
          <PopoverClose data-variant="solid">Copy Link</PopoverClose>
        </>
      }
    >
      <Input label="Link" readOnly defaultValue="acme.app/d/q3-roadmap" />
    </Popover>
  )
}

function HoverCardPreview() {
  return (
    <HoverCard
      trigger="@hollis"
      href="https://example.com/people/hollis"
      content={
        <div>
          <p>Hollis Grant</p>
          <p data-slot="hint">Design engineer on the payments team.</p>
        </div>
      }
    />
  )
}

function TooltipPreview() {
  return (
    <Tooltip
      delay={250}
      label="Add to library"
      trigger={<BookmarkIcon aria-hidden="true" />}
      content="Add to library"
    />
  )
}

function ToastPreview() {
  const [toaster] = useState(() => createToaster())

  useEffect(() => () => toaster.dismiss(), [toaster])

  return (
    <>
      <ThemeButton
        variant="secondary"
        onClick={() =>
          toaster("Event created", {
            description: "Friday, June 12 at 10:00 AM",
            action: { label: "Undo", onAction: () => {} },
          })
        }
      >
        Create Event
      </ThemeButton>
      <ToastRegion toaster={toaster}>
        {() => (
          <Toast>
            <div data-slot="stack">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction data-variant="solid" />
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

function ProgressPreview() {
  return (
    <div data-slot="stack" style={{ width: "min(280px, 100%)" }}>
      <Progress value={60}>
        <ProgressLabel>Exporting video</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </div>
  )
}

function MeterPreview() {
  return <Meter label="Storage used" value={68} />
}

/* ─── 数据展示 ─── */

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reactions", label: "Reactions" },
  { value: "billing", label: "Billing" },
]

function ListboxPreview() {
  return (
    <Listbox
      label="Email me about"
      multiple
      activation="automatic"
      defaultValue={["mentions"]}
      options={topics}
    />
  )
}

const treeItems = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
    ],
  },
  {
    value: "components",
    label: "components",
    children: [
      { value: "components/button.tsx", label: "button.tsx" },
      { value: "components/card.tsx", label: "card.tsx" },
    ],
  },
  { value: "package.json", label: "package.json" },
]

function TreePreview() {
  return <Tree aria-label="Files" items={treeItems} />
}

const events = [
  {
    title: "Deployed to production",
    dateTime: "2026-11-10T14:32",
    time: "Today, 2:32 PM",
    description: "Version 2.4.1 is live in every region.",
  },
  {
    title: "Checks passed",
    dateTime: "2026-11-10T14:20",
    time: "Today, 2:20 PM",
    description: "312 tests and the bundle size budget.",
  },
]

function TimelinePreview() {
  return <Timeline aria-label="Activity" items={events} />
}

const tableProjects = [
  { id: "p1", name: "Website redesign", owner: "Ada", progress: 72 },
  { id: "p2", name: "Mobile app launch", owner: "Lin", progress: 45 },
  { id: "p3", name: "Billing migration", owner: "Grace", progress: 100 },
]

function SortableDataTablePreview() {
  return (
    <SortableDataTable
      caption="Projects"
      rows={tableProjects}
      columns={[
        { key: "name", label: "Project" },
        { key: "owner", label: "Owner" },
        {
          key: "progress",
          label: "Progress",
          render: (value) => `${String(value)}%`,
        },
      ]}
      rowKey="id"
      defaultSort={{ key: "progress", direction: "desc" }}
    />
  )
}

function CarouselPreview() {
  return <Carousel label="Featured" items={[1, 2, 3]} />
}

const requests = [
  { value: "document", label: "/", start: 0, duration: 182 },
  { value: "styles", label: "app.css", start: 190, duration: 96 },
  { value: "script", label: "app.js", start: 192, duration: 410 },
  { value: "user", label: "api/user", start: 610, duration: 240 },
]

const requestSizes: Record<string, string> = {
  document: "14 kB",
  styles: "8 kB",
  script: "212 kB",
  user: "1 kB",
}

function WaterfallPreview() {
  return (
    <Waterfall
      aria-label="Network requests"
      items={requests}
      sizes={requestSizes}
    />
  )
}

/* ─── 布局与容器 ─── */

function AccordionPreview() {
  return (
    <Accordion
      defaultValue={["shipping"]}
      items={[
        {
          value: "shipping",
          title: "What are your shipping options?",
          content: (
            <p>
              Standard (5–7 days), express (2–3 days) and overnight shipping are
              available.
            </p>
          ),
        },
        {
          value: "returns",
          title: "What is your return policy?",
          content: <p>Return unused items within 30 days.</p>,
        },
      ]}
    />
  )
}

function CollapsiblePreview() {
  return (
    <Collapsible
      data-variant="card"
      defaultOpen
      trigger={
        <>
          <span data-slot="stack">
            <span>Order #4189</span>
            <span data-slot="hint">3 items, $84.00</span>
          </span>
          <ChevronDownIcon aria-hidden="true" />
        </>
      }
    >
      <div data-slot="row">
        <span>Linen shirt</span>
        <span>$48.00</span>
      </div>
      <div data-slot="row">
        <span>Canvas tote</span>
        <span>$18.00</span>
      </div>
    </Collapsible>
  )
}

function ResizablePreview() {
  return (
    <Resizable>
      <ResizablePanel defaultSize={35} minSize={20}>
        <h3>Files</h3>
        <ul>
          <li>page.tsx</li>
          <li>layout.tsx</li>
        </ul>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize files" />
      <ResizablePanel defaultSize={65} minSize={40}>
        <h3>page.tsx</h3>
        <span data-slot="hint">Saved just now</span>
      </ResizablePanel>
    </Resizable>
  )
}

const tags = Array.from({ length: 12 }, (_, index) => `v1.2.0-beta.${12 - index}`)

function ScrollAreaPreview() {
  return (
    <ScrollArea viewportLabel="Tags">
      <h3>Tags</h3>
      <ul>
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </ScrollArea>
  )
}

const cropperPhoto = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#e5e5e5"/><circle cx="460" cy="150" r="56" fill="#fafafa"/><path d="M0 280 120 170l110 100 120-130 130 125 90-60 70 40v175H0z" fill="#a3a3a3"/><path d="M0 330l160-80 120 70 150-80 210 85v95H0z" fill="#525252"/><path d="M0 380q160-35 320-10t320-5v55H0z" fill="#262626"/></svg>`
)}`

const cropHandles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

function ImageCropperPreview() {
  return (
    <ImageCropper
      aria-label="Photo"
      src={cropperPhoto}
      aspectRatio={16 / 9}
      minWidth={64}
      minHeight={64}
    >
      <ImageCropperViewport>
        <ImageCropperImage alt="Mountains at sunset" />
        <ImageCropperSelection>
          <ImageCropperGrid />
        </ImageCropperSelection>
        {cropHandles.map((position) => (
          <ImageCropperHandle key={position} position={position} />
        ))}
      </ImageCropperViewport>
    </ImageCropper>
  )
}

export const GALLERY_GROUPS: GalleryGroup[] = [
  {
    label: "基础组件",
    items: [
      {
        slug: "button",
        name: "Button",
        description: "主要、次要与轻量操作",
        Preview: ButtonPreview,
      },
      {
        slug: "button-group",
        name: "Button Group",
        description: "把相关操作放在一起",
        Preview: ButtonGroupPreview,
      },
      {
        slug: "label",
        name: "Label",
        description: "标注表单控件",
        Preview: LabelPreview,
      },
      {
        slug: "avatar",
        name: "Avatar",
        description: "头像与首字母占位",
        Preview: AvatarPreview,
      },
      {
        slug: "separator",
        name: "Separator",
        description: "分隔相关内容",
        Preview: SeparatorPreview,
      },
    ],
  },
  {
    label: "表单输入",
    items: [
      {
        slug: "field",
        name: "Field",
        description: "标签、控件与说明的组合",
        Preview: FieldPreview,
      },
      {
        slug: "input",
        name: "Input",
        description: "单行文本与前后缀",
        Preview: InputPreview,
      },
      {
        slug: "search",
        name: "Search",
        description: "带图标与清除按钮的搜索框",
        Preview: SearchPreview,
      },
      {
        slug: "textarea",
        name: "Textarea",
        description: "多行文本输入",
        Preview: TextareaPreview,
      },
      {
        slug: "number-input",
        name: "Number Input",
        description: "数字步进与范围",
        Preview: NumberInputPreview,
      },
      {
        slug: "password-input",
        name: "Password Input",
        description: "可切换可见性",
        Preview: PasswordInputPreview,
      },
      {
        slug: "otp-input",
        name: "OTP Input",
        description: "分段验证码输入",
        Preview: OtpInputPreview,
        wide: true,
      },
      {
        slug: "autocomplete",
        name: "Autocomplete",
        description: "输入时给出建议",
        Preview: AutocompletePreview,
      },
      {
        slug: "combobox",
        name: "Combobox",
        description: "可搜索的下拉选择",
        Preview: ComboboxPreview,
      },
      {
        slug: "select",
        name: "Select",
        description: "从选项中选择一个",
        Preview: SelectPreview,
      },
      {
        slug: "token-input",
        name: "Token Input",
        description: "把输入变成可删除的 token",
        Preview: TokenInputPreview,
      },
      {
        slug: "file-input",
        name: "File Input",
        description: "拖放或浏览上传文件",
        Preview: FileInputPreview,
        tall: true,
      },
      {
        slug: "color-picker",
        name: "Color Picker",
        description: "颜色、预设与透明度",
        Preview: ColorPickerPreview,
      },
      {
        slug: "slider",
        name: "Slider",
        description: "在范围内调整数值",
        Preview: SliderPreview,
      },
      {
        slug: "rating",
        name: "Rating",
        description: "星级评分",
        Preview: RatingPreview,
      },
    ],
  },
  {
    label: "选择与切换",
    items: [
      {
        slug: "checkbox",
        name: "Checkbox",
        description: "多选与禁用状态",
        Preview: CheckboxPreview,
      },
      {
        slug: "radio",
        name: "Radio",
        description: "在选项中选择一个",
        Preview: RadioPreview,
      },
      {
        slug: "switch",
        name: "Switch",
        description: "开启或关闭一项设置",
        Preview: SwitchPreview,
      },
      {
        slug: "toggle",
        name: "Toggle",
        description: "按下状态与图标组",
        Preview: TogglePreview,
      },
      {
        slug: "segmented-control",
        name: "Segmented Control",
        description: "分段切换视图",
        Preview: SegmentedControlPreview,
      },
      {
        slug: "theme-switch",
        name: "Theme Switch",
        description: "浅色、深色或跟随系统",
        Preview: ThemeSwitchPreview,
      },
      {
        slug: "preferences",
        name: "Preferences",
        description: "保存用户的界面偏好",
        Preview: PreferencesPreview,
      },
    ],
  },
  {
    label: "日期与时间",
    items: [
      {
        slug: "time-picker",
        name: "Time Picker",
        description: "选择时间",
        Preview: TimePickerPreview,
      },
      {
        slug: "date-picker",
        name: "Date Picker",
        description: "选择日期",
        Preview: DatePickerPreview,
      },
      {
        slug: "calendar",
        name: "Calendar",
        description: "月视图日期选择",
        Preview: CalendarPreview,
        wide: true,
        tall: true,
      },
      {
        slug: "date-range-picker",
        name: "Date Range Picker",
        description: "选择开始与结束日期",
        Preview: DateRangePickerPreview,
      },
    ],
  },
  {
    label: "导航与菜单",
    items: [
      {
        slug: "navigation-menu",
        name: "Navigation Menu",
        description: "带面板的站点导航",
        Preview: NavigationMenuPreview,
        wide: true,
      },
      {
        slug: "menu",
        name: "Menu",
        description: "操作与命令列表",
        Preview: MenuPreview,
      },
      {
        slug: "menubar",
        name: "Menubar",
        description: "桌面应用式菜单栏",
        Preview: MenubarPreview,
        wide: true,
      },
      {
        slug: "command",
        name: "Command",
        description: "可搜索的命令面板",
        Preview: CommandPreview,
        wide: true,
        tall: true,
      },
      {
        slug: "trigger-menu",
        name: "Trigger Menu",
        description: "输入 @ 触发提及列表",
        Preview: TriggerMenuPreview,
      },
      {
        slug: "toolbar",
        name: "Toolbar",
        description: "一组工具按钮",
        Preview: ToolbarPreview,
      },
      {
        slug: "tabs",
        name: "Tabs",
        description: "在内容面板间切换",
        Preview: TabsPreview,
        wide: true,
      },
      {
        slug: "pagination",
        name: "Pagination",
        description: "分页导航",
        Preview: PaginationPreview,
        wide: true,
      },
    ],
  },
  {
    label: "弹层与反馈",
    items: [
      {
        slug: "alert",
        name: "Alert",
        description: "常驻提示与恢复引导",
        Preview: AlertPreview,
        wide: true,
      },
      {
        slug: "dialog",
        name: "Dialog",
        description: "模态对话框",
        Preview: DialogPreview,
      },
      {
        slug: "alert-dialog",
        name: "Alert Dialog",
        description: "需要确认的危险操作",
        Preview: AlertDialogPreview,
      },
      {
        slug: "drawer",
        name: "Drawer",
        description: "从侧边展开的面板",
        Preview: DrawerPreview,
      },
      {
        slug: "bottom-sheet",
        name: "Bottom Sheet",
        description: "从底部展开的面板",
        Preview: BottomSheetPreview,
        example: "bottom-sheet/basic",
      },
      {
        slug: "popover",
        name: "Popover",
        description: "锚定在触发器旁的浮层",
        Preview: PopoverPreview,
      },
      {
        slug: "hover-card",
        name: "Hover Card",
        description: "悬停时显示预览",
        Preview: HoverCardPreview,
      },
      {
        slug: "tooltip",
        name: "Tooltip",
        description: "简短的悬停提示",
        Preview: TooltipPreview,
      },
      {
        slug: "toast",
        name: "Toast",
        description: "短暂的操作反馈",
        Preview: ToastPreview,
      },
      {
        slug: "progress",
        name: "Progress",
        description: "任务完成进度",
        Preview: ProgressPreview,
      },
      {
        slug: "meter",
        name: "Meter",
        description: "在范围内的度量",
        Preview: MeterPreview,
      },
    ],
  },
  {
    label: "数据展示",
    items: [
      {
        slug: "listbox",
        name: "Listbox",
        description: "可多选的选项列表",
        Preview: ListboxPreview,
        tall: true,
      },
      {
        slug: "tree",
        name: "Tree",
        description: "可展开的层级结构",
        Preview: TreePreview,
        tall: true,
      },
      {
        slug: "sortable-data-table",
        name: "Sortable Data Table",
        description: "可排序与多选的数据表",
        Preview: SortableDataTablePreview,
        wide: true,
      },
      {
        slug: "timeline",
        name: "Timeline",
        description: "按时间排列的事件",
        Preview: TimelinePreview,
        tall: true,
      },
      {
        slug: "carousel",
        name: "Carousel",
        description: "横向浏览幻灯片",
        Preview: CarouselPreview,
        wide: true,
      },
      {
        slug: "waterfall",
        name: "Waterfall",
        description: "请求耗时瀑布图",
        Preview: WaterfallPreview,
        wide: true,
        tall: true,
      },
    ],
  },
  {
    label: "布局与容器",
    items: [
      {
        slug: "accordion",
        name: "Accordion",
        description: "折叠展示多个区块",
        Preview: AccordionPreview,
        tall: true,
      },
      {
        slug: "collapsible",
        name: "Collapsible",
        description: "展开或收起一块内容",
        Preview: CollapsiblePreview,
        tall: true,
      },
      {
        slug: "resizable",
        name: "Resizable",
        description: "拖动分隔条调整面板",
        Preview: ResizablePreview,
        wide: true,
        tall: true,
      },
      {
        slug: "scroll-area",
        name: "Scroll Area",
        description: "自定义滚动条",
        Preview: ScrollAreaPreview,
        tall: true,
      },
      {
        slug: "image-cropper",
        name: "Image Cropper",
        description: "框选并裁剪图片",
        Preview: ImageCropperPreview,
        wide: true,
        tall: true,
      },
    ],
  },
]
