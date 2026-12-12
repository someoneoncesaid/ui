import * as React from "react"
import { useSiteTone } from "../docs-site/components/site-tone"
import {
  ThemeRoot,
  ThemeButton,
  Input,
  Textarea,
  Field,
  FieldLabel,
  Search,
  SortableDataTable,
  type DataColumn,
  type SortState,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  ButtonGroup,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerForm,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  Switch,
  SwitchThumb,
  Progress,
  ProgressIndicator,
  ProgressTrack,
  Toast,
  ToastClose,
  ToastRegion,
  ToastTitle,
  createToaster,
  createAgent,
  Avatar,
  AvatarFallback,
} from "@oncesaid/ui"
import {
  Badge,
  EmptyState,
  Grid,
  Inline,
  NavigationItem,
  Panel,
  Stack,
  Stat,
  Text,
} from "./layout"
import { FilterMenu, ScreenShell } from "@oncesaid/filter-bar"
import {
  ArrowDownToLine,
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  Layers3,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Ruler,
  Settings2,
  Trash2,
  TriangleAlert,
  Users,
  X,
} from "lucide-react"
import {
  initialProjects,
  projectStatuses,
  projectTeams,
  storageKey,
  teamMembers,
  type Project,
  type ProjectStatus,
} from "./admin-data"
import "@oncesaid/ui/components.css"
import "@oncesaid/filter-bar/styles.css"
import "./layout.css"
import "./admin-notifications.css"
import "./admin-spec-overlay.css"

type Page = "projects" | "overview" | "members" | "settings"
type Notice = {
  id: string
  kind: "member" | "warning" | "chat"
  member?: string
  title: string
  detail: string
  time: string
  read?: boolean
}
const noticeGradients: Record<string, string> = {
  blue: "linear-gradient(135deg, #60a5fa, #7c3aed)",
  purple: "linear-gradient(135deg, #a78bfa, #6366f1)",
  orange: "linear-gradient(135deg, #f59e0b, #ef4444)",
  green: "linear-gradient(135deg, #34d399, #0ea5a4 60%, #a78bfa)",
  pink: "linear-gradient(135deg, #f472b6, #a78bfa)",
  slate: "linear-gradient(135deg, #94a3b8, #64748b)",
}
type Draft = Omit<Project, "id" | "progress" | "budget"> & {
  progress: string
  budget: string
}
const adminDemoAgent = createAgent()
const titles = {
  projects: "项目空间",
  overview: "工作区概览",
  members: "团队成员",
  settings: "工作区设置",
}
const money = (amount: number) =>
  new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0,
  }).format(amount)
const emptyDraft = (): Draft => ({
  name: "",
  description: "",
  team: "产品设计",
  owner: "陈思远",
  status: "待启动",
  priority: "中",
  progress: "0",
  due: "2026-12-31",
  budget: "0",
})

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <Select
      aria-label={label}
      value={value}
      onValueChange={(next) => next !== null && onChange(next)}
      options={options.map((option) => ({ value: option, label: option }))}
    />
  )
}

function MemberAvatar({ name }: { name: string }) {
  const member =
    teamMembers.find((member) => member.name === name) ?? teamMembers[0]
  return (
    <Avatar aria-label={name} role="img">
      <AvatarFallback>{member.initials}</AvatarFallback>
    </Avatar>
  )
}

function NoticeAvatar({ name }: { name: string }) {
  const member =
    teamMembers.find((member) => member.name === name) ?? teamMembers[0]
  return (
    <Avatar
      aria-label={name}
      role="img"
      data-size="lg"
      className={`admin-notifications__avatar admin-notifications__avatar--${member.tone in noticeGradients ? member.tone : "blue"}`}
    >
      <AvatarFallback>{member.initials}</AvatarFallback>
    </Avatar>
  )
}

const workspaces = [
  {
    id: "studio",
    name: "Studio 团队",
    key: storageKey,
    projects: initialProjects,
  },
  {
    id: "growth",
    name: "增长团队",
    key: storageKey + "-growth",
    projects: initialProjects.filter((project) => project.team === "市场运营"),
  },
]
type Workspace = (typeof workspaces)[number]

function Navigation({
  page,
  onNavigate,
  workspace,
  names,
  onSwitch,
  activeProjects,
  onProject,
}: {
  page: Page
  onNavigate: (page: Page) => void
  workspace: Workspace
  names: Record<string, string>
  onSwitch: (id: string) => void
  activeProjects: Project[]
  onProject: (project: Project) => void
}) {
  return (
    <Stack gap="lg">
      <Select value={workspace.id} onValueChange={(id) => id && onSwitch(id)}>
        <SelectTrigger aria-label="切换工作区">
          <Layers3 aria-hidden="true" strokeWidth={2.25} />
          {names[workspace.id]}
          <ChevronDown aria-hidden="true" strokeWidth={2.25} />
        </SelectTrigger>
        <SelectContent>
          {workspaces.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {names[item.id]}
              <SelectItemIndicator>
                <Check aria-hidden="true" strokeWidth={2.25} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <nav aria-label="工作区导航">
        <Stack gap="sm">
          {(
            [
              { key: "overview", label: "工作区概览", icon: LayoutDashboard },
              { key: "projects", label: "项目空间", icon: FolderKanban },
              { key: "members", label: "团队成员", icon: Users },
              { key: "settings", label: "工作区设置", icon: Settings2 },
            ] as const
          ).map((item) => (
            <NavigationItem
              key={item.key}
              active={page === item.key}
              icon={<item.icon aria-hidden="true" strokeWidth={3} />}
              onClick={() => onNavigate(item.key)}
            >
              {item.label}
            </NavigationItem>
          ))}
        </Stack>
      </nav>
      {activeProjects.length > 0 && (
        <Stack gap="sm">
          <Text tone="muted" size="sm">
            进行中的项目
          </Text>
          {activeProjects.slice(0, 4).map((project) => (
            <NavigationItem
              key={project.id}
              icon={<FolderKanban aria-hidden="true" strokeWidth={3} />}
              onClick={() => onProject(project)}
            >
              {project.name}
            </NavigationItem>
          ))}
        </Stack>
      )}
      <footer>
        <Inline>
          <MemberAvatar name="陈思远" />
          <Stack gap="sm">
            <strong>陈思远</strong>
            <Text tone="muted" size="sm">
              工作区管理员
            </Text>
          </Stack>
        </Inline>
      </footer>
    </Stack>
  )
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const tones = {
    进行中: "info",
    待启动: "neutral",
    已完成: "success",
    已暂停: "warning",
  } as const
  return <Badge tone={tones[status]}>{status}</Badge>
}

function AdminDemo() {
  const [workspace, setWorkspace] = React.useState(workspaces[0])
  const [collapsed, setCollapsed] = React.useState(false)
  const [names, setNames] = React.useState<Record<string, string>>(
    Object.fromEntries(workspaces.map((item) => [item.id, item.name])),
  )
  React.useEffect(() => {
    try {
      const current = localStorage.getItem(storageKey + "-active")
      setWorkspace(
        workspaces.find((item) => item.id === current) ?? workspaces[0],
      )
      setCollapsed(localStorage.getItem(storageKey + "-collapsed") === "true")
      for (const item of workspaces) {
        const saved = JSON.parse(
          localStorage.getItem(item.key + "-settings") ?? "null",
        )
        if (typeof saved?.name === "string")
          setNames((prev) => ({ ...prev, [item.id]: saved.name }))
      }
    } catch {
      // Browser storage can be unavailable.
    }
  }, [])
  return (
    <WorkspaceDemo
      key={workspace.id}
      workspace={workspace}
      names={names}
      onRename={(name) =>
        setNames((prev) => ({ ...prev, [workspace.id]: name }))
      }
      onSwitch={(id) => {
        const next = workspaces.find((item) => item.id === id)
        if (next) {
          setWorkspace(next)
          storePreference("active", id)
        }
      }}
      collapsed={collapsed}
      onToggle={() => {
        setCollapsed(!collapsed)
        storePreference("collapsed", String(!collapsed))
      }}
    />
  )
}

function storePreference(key: string, value: string) {
  try {
    localStorage.setItem(storageKey + "-" + key, value)
  } catch {
    // Keep the current session usable when storage is unavailable.
  }
}

function WorkspaceDemo({
  workspace,
  names,
  onRename,
  onSwitch,
  collapsed,
  onToggle,
}: {
  workspace: Workspace
  names: Record<string, string>
  onRename: (name: string) => void
  onSwitch: (id: string) => void
  collapsed: boolean
  onToggle: () => void
}) {
  const tone = useSiteTone()
  const [page, setPage] = React.useState<Page>("projects")
  const [projects, setProjects] = React.useState(workspace.projects)
  const [loaded, setLoaded] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("全部项目")
  const [team, setTeam] = React.useState("全部团队")
  const [view, setView] = React.useState<"list" | "board">("list")
  const [tableSort, setTableSort] = React.useState<SortState | null>(null)
  const [pageNumber, setPageNumber] = React.useState(1)
  const [selected, setSelected] = React.useState<string[]>([])
  const [editing, setEditing] = React.useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [specOverlay, setSpecOverlay] = React.useState(false)
  const [draft, setDraft] = React.useState<Draft>(emptyDraft)
  const [removing, setRemoving] = React.useState<string[]>([])
  const [noticeFilter, setNoticeFilter] = React.useState<"all" | "unread">(
    "all",
  )
  const [readNoticeIds, setReadNoticeIds] = React.useState<string[]>([])
  const [dismissedNoticeIds, setDismissedNoticeIds] = React.useState<string[]>(
    [],
  )
  const [clearedReadNotices, setClearedReadNotices] = React.useState(false)
  const [expandedNoticeId, setExpandedNoticeId] = React.useState<string | null>(
    null,
  )
  const [weeklyDigest, setWeeklyDigest] = React.useState(true)
  const [deliveryNotice, setDeliveryNotice] = React.useState(true)
  const [workspaceName, setWorkspaceName] = React.useState(workspace.name)
  const [toast] = React.useState(() => createToaster())

  React.useEffect(() => {
    try {
      const settings = localStorage.getItem(workspace.key + "-settings")
      if (settings) {
        const value = JSON.parse(settings)
        if (typeof value.name === "string") {
          setWorkspaceName(value.name)
        }
        if (typeof value.weeklyDigest === "boolean")
          setWeeklyDigest(value.weeklyDigest)
        if (typeof value.deliveryNotice === "boolean")
          setDeliveryNotice(value.deliveryNotice)
      }
      const saved = localStorage.getItem(workspace.key)
      if (saved) {
        const value = JSON.parse(saved)
        if (
          Array.isArray(value) &&
          value.every(
            (item) =>
              typeof item.id === "string" &&
              typeof item.name === "string" &&
              typeof item.progress === "number" &&
              typeof item.budget === "number",
          )
        )
          setProjects(value)
      }
    } catch {
      toast("本地数据读取失败，已载入演示项目")
    }
    setLoaded(true)
    Object.assign(window, { adminDemoAgent })
    return () => {
      toast.dismiss()
    }
  }, [toast, workspace])

  React.useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(workspace.key, JSON.stringify(projects))
    } catch {
      toast("浏览器存储空间不足，本次修改暂未保存")
    }
  }, [projects, loaded, toast, workspace])

  const active = projects.filter((project) => project.status === "进行中")
  const completed = projects.filter((project) => project.status === "已完成")
  const filtered = projects
    .filter(
      (project) =>
        (status === "全部项目" || project.status === status) &&
        (team === "全部团队" || project.team === team) &&
        `${project.name} ${project.id} ${project.owner}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      tableSort?.direction === "asc"
        ? a.due.localeCompare(b.due)
        : tableSort?.direction === "desc"
          ? b.due.localeCompare(a.due)
          : 0,
    )
  const soonestActive = [...active].sort((a, b) => a.due.localeCompare(b.due))[0]
  const reviewActive =
    active.find(
      (project) =>
        project.id !== soonestActive?.id &&
        project.owner !== completed[0]?.owner,
    ) ??
    active.find((project) => project.id !== soonestActive?.id) ??
    active[0]
  const notices: Notice[] = [
    ...(completed[0]
      ? [
          {
            id: `done-${completed[0].id}`,
            kind: "member" as const,
            member: completed[0].owner,
            title: `${completed[0].name}已完成`,
            detail: `${completed[0].owner}完成了本阶段交付。`,
            time: "12分钟前",
          },
        ]
      : []),
    ...(deliveryNotice && soonestActive
      ? [
          {
            id: `due-${soonestActive.id}`,
            kind: "warning" as const,
            title: `${soonestActive.name}交付提醒`,
            detail: `截止日期 ${soonestActive.due}，请确认交付范围。`,
            time: "2小时前",
          },
        ]
      : []),
    ...(reviewActive
      ? [
          {
            id: `review-${reviewActive.id}`,
            kind: "member" as const,
            member: reviewActive.owner,
            title: `${reviewActive.name}需要你确认`,
            detail: `${reviewActive.owner}更新了项目进度至 ${reviewActive.progress}%。`,
            time: "3小时前",
          },
        ]
      : []),
    ...(completed[1]
      ? [
          {
            id: `done-${completed[1].id}`,
            kind: "chat" as const,
            title: `${completed[1].name}已完成`,
            detail: `${completed[1].owner}完成了本阶段交付。`,
            time: "昨天",
            read: true,
          },
        ]
      : []),
  ]
  const isNoticeRead = (notice: Notice) =>
    Boolean(notice.read || readNoticeIds.includes(notice.id))
  const availableNotices = notices.filter(
    (notice) => !dismissedNoticeIds.includes(notice.id),
  )
  const unreadNotices = availableNotices.filter((notice) => !isNoticeRead(notice))
  const readNotices = availableNotices.filter((notice) => isNoticeRead(notice))
  const visibleNotices = availableNotices.filter(
    (notice) =>
      (noticeFilter === "all" || !isNoticeRead(notice)) &&
      (!clearedReadNotices || !isNoticeRead(notice)),
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / 6))
  const currentPage = Math.min(pageNumber, pageCount)
  const visible = filtered.slice((currentPage - 1) * 6, currentPage * 6)
  const totalBudget = projects.reduce((sum, project) => sum + project.budget, 0)

  function navigate(next: Page) {
    setPage(next)
  }
  function edit(project?: Project) {
    setEditing(project?.id ?? null)
    setDraft(
      project
        ? {
            ...project,
            progress: String(project.progress),
            budget: String(project.budget),
          }
        : emptyDraft(),
    )
    setDrawerOpen(true)
  }
  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const project: Project = {
      ...draft,
      id: editing ?? `PRJ-${Date.now().toString().slice(-6)}`,
      name: draft.name.trim(),
      progress: draft.status === "已完成" ? 100 : Number(draft.progress),
      budget: Number(draft.budget),
    }
    if (!project.name) return
    setProjects((previous) =>
      editing
        ? previous.map((item) => (item.id === editing ? project : item))
        : [project, ...previous],
    )
    setDrawerOpen(false)
    setPageNumber(1)
    toast(editing ? "项目修改已保存" : "项目已创建")
  }
  function remove() {
    setProjects((previous) =>
      previous.filter((project) => !removing.includes(project.id)),
    )
    setSelected((previous) => previous.filter((id) => !removing.includes(id)))
    toast(`已删除 ${removing.length} 个项目`)
    setRemoving([])
  }
  function exportProjects() {
    const rows = [
      [
        "编号",
        "项目名称",
        "负责人",
        "所属团队",
        "状态",
        "进度",
        "截止日期",
        "预算",
      ],
      ...filtered.map((project) => [
        project.id,
        project.name,
        project.owner,
        project.team,
        project.status,
        project.progress,
        project.due,
        project.budget,
      ]),
    ]
    const csv =
      "\uFEFF" +
      rows
        .map((row) =>
          row
            .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
            .join(","),
        )
        .join("\r\n")
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    )
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "项目列表.csv"
    anchor.click()
    URL.revokeObjectURL(url)
    toast(`已导出 ${filtered.length} 个项目`)
  }
  const metrics = [
    {
      label: "全部项目",
      value: projects.length,
      note: "每个想法，都值得被推进",
    },
    {
      label: "进行中的项目",
      value: active.length,
      note: "团队正在协力推进",
    },
    {
      label: "已完成交付",
      value: completed.length,
      note: `交付率 ${Math.round((completed.length / Math.max(1, projects.length)) * 100)}%`,
    },
    {
      label: "项目总预算",
      value: money(totalBudget),
      note: "覆盖工作区内全部项目",
    },
  ]

  const columns: DataColumn<Project>[] = [
    {
      key: "name",
      label: "项目名称",
      sortable: false,
      render: (_value, project) => (
        <Stack gap="sm">
          <ThemeButton
            variant="ghost"
            size="sm"
            onClick={() => edit(project)}
            aria-label={`编辑 ${project.name}`}
          >
            {project.name}
          </ThemeButton>
          <Text tone="muted" size="sm" title={project.description}>
            {project.description}
          </Text>
        </Stack>
      ),
    },
    {
      key: "owner",
      width: 96,
      label: "负责人",
      sortable: false,
      render: (_value, project) => (
        <Inline>
          <Text>{project.owner}</Text>
        </Inline>
      ),
    },
    {
      key: "status",
      width: 84,
      label: "状态",
      sortable: false,
      render: (_value, project) => (
        <StatusBadge status={project.status} />
      ),
    },
    {
      key: "progress",
      width: 136,
      label: "进度",
      sortable: false,
      render: (_value, project) => (
        <Progress
          value={project.progress}
          aria-label={`${project.name}进度`}
        >
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
          <Text size="sm" tone="muted">
            {project.progress}%
          </Text>
        </Progress>
      ),
    },
    { key: "due", label: "截止日期", width: 112 },
    {
      key: "actions",
      width: 72,
      label: "操作",
      sortable: false,
      render: (_value, project) => (
        <Menu
          onAction={(value) => {
            if (value === "edit") edit(project)
            if (value === "delete") setRemoving([project.id])
            if (value === "complete") {
              setProjects((previous) =>
                previous.map((item) =>
                  item.id === project.id
                    ? { ...item, status: "已完成", progress: 100 }
                    : item,
                ),
              )
              toast("项目已标记为完成")
            }
          }}
        >
          <MenuTrigger aria-label={`${project.name}的操作`}>
            <MoreHorizontal aria-hidden="true" strokeWidth={3} />
          </MenuTrigger>
          <MenuContent>
            <MenuItem value="edit">编辑项目</MenuItem>
            <MenuItem
              value="complete"
              disabled={project.status === "已完成"}
            >
              标记为完成
            </MenuItem>
            <MenuSeparator />
            <MenuItem value="delete">删除项目</MenuItem>
          </MenuContent>
        </Menu>
      ),
    },
  ]

  return (
    <ThemeRoot tone={tone} data-spec-overlay={specOverlay ? "" : undefined}>
      <ScreenShell
        title={titles[page]}
        collapsed={collapsed}
        onToggle={onToggle}
        navigation={
          <Navigation
            page={page}
            onNavigate={navigate}
            workspace={workspace}
            names={names}
            onSwitch={onSwitch}
            activeProjects={active}
            onProject={(project) => {
              setPage("projects")
              setTeam("全部团队")
              setStatus("全部项目")
              setSearch(project.id)
              setPageNumber(1)
            }}
          />
        }
        actions={
          <>
            {page === "projects" && (
                <ThemeButton onClick={() => edit()} size="sm">
                  <Plus aria-hidden="true" strokeWidth={3} />
                  新建项目
                </ThemeButton>
              )}
              {typeof window !== "undefined" &&
              /(^|\/)admin(?:\.html)?\/?$/.test(window.location.pathname) ? (
                <ThemeButton
                  variant="ghost"
                  aria-label="在新窗口打开"
                  onClick={() => {
                    window.open(
                      `${window.location.pathname.replace(
                        /\/admin(?:\.html)?\/?$/,
                        "/admin-preview",
                      )}${window.location.search}`,
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }}
                  size="sm"
                >
                  <ExternalLink aria-hidden="true" strokeWidth={3} />
                  新窗口
                </ThemeButton>
              ) : null}
              <ThemeButton
                variant="ghost"
                size="sm"
                aria-pressed={specOverlay}
                aria-label="间距圆角规范蒙层"
                title="间距圆角规范蒙层"
                onClick={() => setSpecOverlay((value) => !value)}
              >
                <Ruler aria-hidden="true" strokeWidth={2.25} />
                规范
              </ThemeButton>
              <Popover>
                <span className="admin-notifications__bell">
                  <PopoverTrigger
                    aria-label="查看通知"
                    render={
                      <ThemeButton variant="secondary" size="sm" />
                    }
                  >
                    <Bell aria-hidden="true" strokeWidth={2.5} />
                  </PopoverTrigger>
                  {unreadNotices.length > 0 && (
                    <span
                      className="admin-notifications__badge"
                      aria-hidden="true"
                    >
                      {unreadNotices.length}
                    </span>
                  )}
                </span>
                <PopoverContent
                  className="admin-notifications"
                  align="end"
                  sideOffset={10}
                >
                  <div className="admin-notifications__head">
                    <div className="admin-notifications__title-row">
                      <span className="admin-notifications__title">
                        <PopoverTitle>通知中心</PopoverTitle>
                        {unreadNotices.length > 0 && (
                          <span className="admin-notifications__count">
                            {unreadNotices.length}
                          </span>
                        )}
                      </span>
                      <PopoverClose
                        render={
                          <ThemeButton
                            variant="ghost"
                            size="sm"
                            aria-label="关闭通知"
                          />
                        }
                      >
                        <X aria-hidden="true" strokeWidth={2.5} />
                      </PopoverClose>
                    </div>
                    <p className="admin-notifications__subtitle">
                      {unreadNotices.length > 0
                        ? `${unreadNotices.length} 条待处理更新`
                        : "通知已全部处理。"}
                    </p>
                  </div>
                  <div className="admin-notifications__tabs">
                    <div
                      className="admin-notifications__filters"
                      role="group"
                      aria-label="通知筛选"
                    >
                      <button
                        type="button"
                        data-slot="admin-notifications-filter"
                        className={
                          noticeFilter === "all" ? "is-active" : undefined
                        }
                        aria-pressed={noticeFilter === "all"}
                        onClick={() => setNoticeFilter("all")}
                      >
                        全部
                      </button>
                      <button
                        type="button"
                        data-slot="admin-notifications-filter"
                        className={
                          noticeFilter === "unread" ? "is-active" : undefined
                        }
                        aria-pressed={noticeFilter === "unread"}
                        onClick={() => setNoticeFilter("unread")}
                      >
                        未读
                      </button>
                    </div>
                    <ThemeButton
                      variant="ghost"
                      size="sm"
                      disabled={unreadNotices.length === 0}
                      onClick={() => {
                        setReadNoticeIds(
                          availableNotices.map((notice) => notice.id),
                        )
                        setClearedReadNotices(false)
                      }}
                    >
                      <CheckCheck aria-hidden="true" strokeWidth={2.5} />
                      全部已读
                    </ThemeButton>
                  </div>
                  {visibleNotices.length > 0 ? (
                    <div className="admin-notifications__list">
                      {visibleNotices.map((notice) => {
                        const read = isNoticeRead(notice)
                        const expanded = expandedNoticeId === notice.id
                        return (
                          <div
                            key={notice.id}
                            className={
                              "admin-notifications__item" +
                              (read ? " is-read" : "") +
                              (expanded ? " is-expanded" : "")
                            }
                          >
                            <button
                              type="button"
                              data-slot="admin-notifications-row"
                              className="admin-notifications__item-row"
                              aria-expanded={expanded}
                              onClick={() =>
                                setExpandedNoticeId(
                                  expanded ? null : notice.id,
                                )
                              }
                            >
                              <span className="admin-notifications__leading">
                                {notice.kind === "member" && notice.member ? (
                                  <NoticeAvatar name={notice.member} />
                                ) : notice.kind === "warning" ? (
                                  <TriangleAlert
                                    className="admin-notifications__icon is-warning"
                                    aria-hidden="true"
                                    strokeWidth={2.25}
                                  />
                                ) : (
                                  <MessageCircle
                                    className="admin-notifications__icon is-chat"
                                    aria-hidden="true"
                                    strokeWidth={2.25}
                                  />
                                )}
                              </span>
                              <span className="admin-notifications__body">
                                <span className="admin-notifications__item-head">
                                  <span className="admin-notifications__item-title">
                                    {notice.title}
                                  </span>
                                  {!read && (
                                    <span
                                      className="admin-notifications__dot"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="admin-notifications__time">
                                    {notice.time}
                                  </span>
                                </span>
                                <span className="admin-notifications__detail">
                                  {notice.detail}
                                </span>
                              </span>
                            </button>
                            {expanded && (
                              <div className="admin-notifications__panel">
                                <p>
                                  {notice.detail}
                                  {read
                                    ? " 如需继续处理，可以标记为未读或忽略这条通知。"
                                    : " 如需处理，可以标记为已读或忽略这条通知。"}
                                </p>
                                <div className="admin-notifications__actions">
                                  <ThemeButton
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => {
                                      setReadNoticeIds((previous) =>
                                        read
                                          ? previous.filter(
                                              (id) => id !== notice.id,
                                            )
                                          : [...previous, notice.id],
                                      )
                                      setExpandedNoticeId(null)
                                    }}
                                  >
                                    <Check
                                      aria-hidden="true"
                                      strokeWidth={3}
                                    />
                                    {read ? "标记未读" : "标记已读"}
                                  </ThemeButton>
                                  <ThemeButton
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => {
                                      setDismissedNoticeIds((previous) => [
                                        ...previous,
                                        notice.id,
                                      ])
                                      setExpandedNoticeId(null)
                                    }}
                                  >
                                    <X aria-hidden="true" strokeWidth={3} />
                                    忽略
                                  </ThemeButton>
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="admin-notifications__empty">
                      {noticeFilter === "unread" && unreadNotices.length === 0
                        ? "暂无未读通知。"
                        : "通知已全部处理。"}
                    </p>
                  )}
                  <div className="admin-notifications__foot">
                    <span>{readNotices.length} 条已读</span>
                    <ThemeButton
                      variant="ghost"
                      size="sm"
                      disabled={readNotices.length === 0}
                      onClick={() => {
                        setClearedReadNotices(true)
                        setExpandedNoticeId(null)
                      }}
                    >
                      清除已读
                    </ThemeButton>
                  </div>
                </PopoverContent>
              </Popover>
          </>
        }
      >
        {page === "overview" && (
          <Grid columns={4}>
            {metrics.map((metric) => (
              <Stat
                key={metric.label}
                label={metric.label}
                value={metric.value}
                description={metric.note}
              />
            ))}
          </Grid>
        )}
        {page === "projects" && (
          <Stack gap="lg">
            <Inline justify="between">
              <Inline toolbar>
                <Search
                  size="sm"
                  aria-label="搜索项目"
                  placeholder="搜索项目、编号或负责人"
                  value={search}
                  onValueChange={(value) => {
                    setSearch(value)
                    setPageNumber(1)
                  }}
                />
                <FilterMenu
                  label="所属团队筛选"
                  icon={<Users aria-hidden="true" strokeWidth={2.25} />}
                  value={team}
                  options={["全部团队", ...projectTeams]}
                  onChange={(value) => {
                    setTeam(value)
                    setPageNumber(1)
                  }}
                />
                <FilterMenu
                  label="项目状态"
                  icon={<CircleDashed aria-hidden="true" strokeWidth={2.25} />}
                  value={status}
                  options={["全部项目", ...projectStatuses]}
                  onChange={(value) => {
                    setStatus(value)
                    setPageNumber(1)
                  }}
                />
              </Inline>
              <Inline>
                <ButtonGroup aria-label="项目视图">
                  <ThemeButton
                    size="sm"
                    variant="ghost"
                    aria-pressed={view === "list"}
                    onClick={() => setView("list")}
                  >
                    列表
                  </ThemeButton>
                  <ThemeButton
                    size="sm"
                    variant="ghost"
                    aria-pressed={view === "board"}
                    onClick={() => setView("board")}
                  >
                    看板
                  </ThemeButton>
                </ButtonGroup>
                <ThemeButton
                  aria-label="导出列表"
                  variant="ghost"
                  onClick={exportProjects} size="sm">
                  <ArrowDownToLine aria-hidden="true" strokeWidth={3} />
                </ThemeButton>
              </Inline>
            </Inline>
            {selected.length > 0 && (
              <Inline justify="end">
                <ThemeButton
                  variant="danger"
                  size="sm"
                  onClick={() => setRemoving(selected)}
                >
                  <Trash2 aria-hidden="true" strokeWidth={3} />
                  删除选中
                </ThemeButton>
              </Inline>
            )}
            {view === "list" ? (
              filtered.length > 0 ? (
                <SortableDataTable<Project>
                  caption="项目列表"
                  rows={visible}
                  columns={columns}
                  rowKey="id"
                  sort={tableSort}
                  onSortChange={setTableSort}
                  selectable
                  selectedKeys={selected}
                  onSelectionChange={setSelected}
                  itemName={{ one: "个项目", other: "个项目" }}
                />
              ) : null
            ) : (
              filtered.length > 0 && (
                <Grid columns={4}>
                  {projectStatuses.map((stage) => {
                    const items = filtered.filter(
                      (project) => project.status === stage,
                    )
                    return (
                      <Panel
                        key={stage}
                        title={stage}
                        actions={<Text size="sm">{items.length}</Text>}
                      >
                        <Stack>
                          {items.map((project) => (
                            <Stack gap="sm" key={project.id}>
                              <ThemeButton
                                variant="ghost"
                                aria-label={`编辑 ${project.name}`}
                                onClick={() => edit(project)} size="sm">
                                {project.name}
                              </ThemeButton>
                              <Text tone="muted" size="sm">
                                {project.owner} · {project.progress}%
                              </Text>
                            </Stack>
                          ))}
                        </Stack>
                      </Panel>
                    )
                  })}
                </Grid>
              )
            )}
            {visible.length === 0 && (
              <EmptyState
                title="没有找到匹配的项目"
                description="试试其他关键词，或清除筛选条件。"
                action={
                  <ThemeButton
                    variant="secondary"
                    onClick={() => {
                      setSearch("")
                      setTeam("全部团队")
                      setStatus("全部项目")
                    }}
                    size="sm"
                  >
                    清除筛选
                  </ThemeButton>
                }
              />
            )}
            {view === "list" && (
              <Inline justify="between">
                <Text tone="muted" size="sm">
                  共 {filtered.length} 个项目
                  {selected.length > 0 && `，已选 ${selected.length} 个`}
                </Text>
                <Inline>
                  <Text size="sm">每页 6 条</Text>
                  <ThemeButton
                    variant="ghost"
                    aria-label="上一页项目"
                    disabled={currentPage === 1}
                    onClick={() => setPageNumber(currentPage - 1)} size="sm">
                    <ChevronLeft aria-hidden="true" data-mirror="" strokeWidth={3} />
                  </ThemeButton>
                  <Text>
                    {currentPage} / {pageCount}
                  </Text>
                  <ThemeButton
                    variant="ghost"
                    aria-label="下一页项目"
                    disabled={currentPage === pageCount}
                    onClick={() => setPageNumber(currentPage + 1)} size="sm">
                    <ChevronRight aria-hidden="true" data-mirror="" strokeWidth={3} />
                  </ThemeButton>
                </Inline>
              </Inline>
            )}
          </Stack>
        )}
        {page === "overview" && (
          <Stack gap="lg">
            <Grid>
              <Panel
                title="项目状态分布"
                description="根据当前项目数据实时统计。"
              >
                <Stack gap="lg">
                  {projectStatuses.map((value) => (
                    <Stack key={value} gap="sm">
                      <Inline justify="between">
                        <StatusBadge status={value} />
                        <Text>
                          {
                            projects.filter(
                              (project) => project.status === value,
                            ).length
                          }{" "}
                          个项目
                        </Text>
                      </Inline>
                      <Progress
                        value={Math.round(
                          (projects.filter(
                            (project) => project.status === value,
                          ).length /
                            Math.max(1, projects.length)) *
                            100,
                        )}
                        aria-label={`${value}项目占比`}
                      >
                        <ProgressTrack>
                          <ProgressIndicator />
                        </ProgressTrack>
                      </Progress>
                    </Stack>
                  ))}
                </Stack>
              </Panel>
              <Panel title="团队投入" description="各团队负责的项目与预算。">
                <Stack gap="lg">
                  {projectTeams.map((value) => (
                    <Stack gap="sm" key={value}>
                      <strong>{value}</strong>
                      <Text>
                        {
                          projects.filter((project) => project.team === value)
                            .length
                        }{" "}
                        个项目
                      </Text>
                      <Text tone="muted">
                        {money(
                          projects
                            .filter((project) => project.team === value)
                            .reduce((sum, project) => sum + project.budget, 0),
                        )}
                      </Text>
                    </Stack>
                  ))}
                </Stack>
              </Panel>
            </Grid>
            <Panel
              title="即将交付"
              actions={
                <ThemeButton
                  variant="ghost"
                  onClick={() => {
                    setPage("projects")
                    setTableSort({ key: "due", direction: "asc" })
                  }}
                  size="sm"
                >
                  查看全部项目
                </ThemeButton>
              }
            >
              <Stack>
                {projects
                  .filter((project) => project.status === "进行中")
                  .sort((a, b) => a.due.localeCompare(b.due))
                  .slice(0, 3)
                  .map((project) => (
                    <Inline justify="between" key={project.id}>
                      <Stack gap="sm">
                        <strong>{project.name}</strong>
                        <Text tone="muted" size="sm">
                          {project.owner} · {project.due}
                        </Text>
                      </Stack>
                      <ThemeButton
                        variant="secondary"
                        onClick={() => edit(project)} size="sm">
                        查看项目
                      </ThemeButton>
                    </Inline>
                  ))}
              </Stack>
            </Panel>
          </Stack>
        )}
        {page === "members" && (
          <Grid columns={3}>
            {teamMembers.map((member) => (
              <Panel
                key={member.name}
                title={member.name}
                description={member.role}
                footer={
                  <ThemeButton
                    variant="secondary"
                    onClick={() => {
                      setPage("projects")
                      setSearch(member.name)
                      setTeam("全部团队")
                      setStatus("全部项目")
                      setPageNumber(1)
                    }}
                    size="sm"
                  >
                    查看负责项目
                  </ThemeButton>
                }
              >
                <Stack>
                  <Inline>
                    <MemberAvatar name={member.name} />
                    <Badge>{member.team}</Badge>
                  </Inline>
                  <Text>
                    负责{" "}
                    {
                      projects.filter(
                        (project) => project.owner === member.name,
                      ).length
                    }{" "}
                    个项目，其中{" "}
                    {
                      projects.filter(
                        (project) =>
                          project.owner === member.name &&
                          project.status === "进行中",
                      ).length
                    }{" "}
                    个进行中。
                  </Text>
                </Stack>
              </Panel>
            ))}
          </Grid>
        )}
        {page === "settings" && (
          <Panel title="基本信息" description="设置保存在当前浏览器中。">
            <Stack gap="lg">
              <Field>
                <FieldLabel>工作区名称</FieldLabel>
                <Input value={workspaceName} onValueChange={setWorkspaceName} />
              </Field>
              <Inline justify="between">
                <Stack gap="sm">
                  <strong>每周项目摘要</strong>
                  <Text tone="muted">保存摘要订阅偏好，用于本地演示。</Text>
                </Stack>
                <Switch
                  aria-label="每周项目摘要"
                  checked={weeklyDigest}
                  onCheckedChange={setWeeklyDigest}
                >
                  <SwitchThumb />
                </Switch>
              </Inline>
              <Inline justify="between">
                <Stack gap="sm">
                  <strong>交付提醒</strong>
                  <Text tone="muted">在通知中心显示即将到期的项目。</Text>
                </Stack>
                <Switch
                  aria-label="交付提醒"
                  checked={deliveryNotice}
                  onCheckedChange={setDeliveryNotice}
                >
                  <SwitchThumb />
                </Switch>
              </Inline>
              <Inline justify="between">
                <ThemeButton
                  variant="secondary"
                  onClick={() => {
                    setProjects(workspace.projects)
                    setSelected([])
                    toast("已恢复初始演示项目")
                  }}
                  size="sm"
                >
                  重置演示数据
                </ThemeButton>
                <ThemeButton
                  onClick={() => {
                    const name = workspaceName.trim() || workspace.name
                    setWorkspaceName(name)
                    onRename(name)
                    try {
                      localStorage.setItem(
                        workspace.key + "-settings",
                        JSON.stringify({ name, weeklyDigest, deliveryNotice }),
                      )
                      toast("工作区设置已保存")
                    } catch {
                      toast("浏览器存储空间不足，设置暂未保存")
                    }
                  }}
                  size="sm"
                >
                  保存设置
                </ThemeButton>
              </Inline>
            </Stack>
          </Panel>
        )}
        <Inline justify="between">
          <Text tone="muted" size="sm">
            {loaded ? "项目更改已保存到当前浏览器" : "正在载入演示数据"}
          </Text>
          <Text tone="muted" size="sm">
            使用 @oncesaid/ui 默认组件
          </Text>
        </Inline>
      </ScreenShell>
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerBackdrop />
        <DrawerContent initialFocus="content">
          <DrawerHeader>
            <Stack gap="sm">
              <DrawerTitle>{editing ? "编辑项目" : "新建项目"}</DrawerTitle>
              <DrawerDescription>
                {editing
                  ? "更新项目资料与进度。"
                  : "填写基本信息，创建一个新项目。"}
              </DrawerDescription>
            </Stack>
            <DrawerClose aria-label="关闭项目编辑">
              <X aria-hidden="true" strokeWidth={3} />
            </DrawerClose>
          </DrawerHeader>
          <DrawerForm onSubmit={save}>
            <DrawerBody>
              <Stack gap="lg">
                <Field>
                  <FieldLabel>项目名称</FieldLabel>
                  <Input
                    value={draft.name}
                    onValueChange={(name) =>
                      setDraft((previous) => ({ ...previous, name }))
                    }
                    placeholder="例如：客户服务工作台"
                    required
                    maxLength={50}
                  />
                </Field>
                <Field>
                  <FieldLabel>项目描述</FieldLabel>
                  <Textarea
                    value={draft.description}
                    onValueChange={(description) =>
                      setDraft((previous) => ({ ...previous, description }))
                    }
                    rows={3}
                  />
                </Field>
                <Grid>
                  <Field>
                    <FieldLabel>所属团队</FieldLabel>
                    <Choice
                      label="编辑项目所属团队"
                      value={draft.team}
                      options={projectTeams}
                      onChange={(team) =>
                        setDraft((previous) => ({ ...previous, team }))
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>项目负责人</FieldLabel>
                    <Choice
                      label="编辑项目负责人"
                      value={draft.owner}
                      options={teamMembers.map((member) => member.name)}
                      onChange={(owner) =>
                        setDraft((previous) => ({ ...previous, owner }))
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>项目状态</FieldLabel>
                    <Choice
                      label="编辑项目状态"
                      value={draft.status}
                      options={projectStatuses}
                      onChange={(status) =>
                        setDraft((previous) => ({
                          ...previous,
                          status: status as ProjectStatus,
                        }))
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>优先级</FieldLabel>
                    <Choice
                      label="编辑项目优先级"
                      value={draft.priority}
                      options={["高", "中", "低"]}
                      onChange={(priority) =>
                        setDraft((previous) => ({
                          ...previous,
                          priority: priority as Project["priority"],
                        }))
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>截止日期</FieldLabel>
                    <DatePicker
                      value={draft.due || undefined}
                      onValueChange={(due) =>
                        setDraft((previous) => ({
                          ...previous,
                          due: typeof due === "string" ? due : "",
                        }))
                      }
                      fixedWeeks
                    />
                  </Field>
                  <Field>
                    <FieldLabel>项目进度 (%)</FieldLabel>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.progress}
                      onValueChange={(progress) =>
                        setDraft((previous) => ({ ...previous, progress }))
                      }
                      required
                    />
                  </Field>
                </Grid>
                <Field>
                  <FieldLabel>项目预算 (元)</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    value={draft.budget}
                    onValueChange={(budget) =>
                      setDraft((previous) => ({ ...previous, budget }))
                    }
                    required
                  />
                </Field>
                <Text tone="muted" size="sm">
                  项目数据仅保存在当前浏览器，不会发送到服务器。
                </Text>
              </Stack>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose
                render={<ThemeButton variant="secondary" size="sm" />}
              >
                取消
              </DrawerClose>
              <ThemeButton type="submit" size="sm">
                {editing ? "保存修改" : "创建项目"}
              </ThemeButton>
            </DrawerFooter>
          </DrawerForm>
        </DrawerContent>
      </Drawer>
      <AlertDialog
        open={removing.length > 0}
        onOpenChange={(open) => {
          if (!open) setRemoving([])
        }}
      >
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogTitle>
            删除
            {removing.length > 1 ? `这 ${removing.length} 个项目` : "这个项目"}
            ？
          </AlertDialogTitle>
          <AlertDialogDescription>
            项目将从当前浏览器中移除，此操作无法撤销。
          </AlertDialogDescription>
          <Inline justify="end">
            <AlertDialogClose
              render={<ThemeButton variant="secondary" size="sm" />}
            >
              保留项目
            </AlertDialogClose>
            <ThemeButton
              data-agent-confirm="删除选中的本地演示项目"
              onClick={remove}
              size="sm"
            >
              确认删除
            </ThemeButton>
          </Inline>
        </AlertDialogContent>
      </AlertDialog>
      <ToastRegion toaster={toast} data-agent-hidden>
        {() => (
          <Toast>
            <ToastTitle />
            <ToastClose aria-label="关闭提示">
              <X aria-hidden="true" strokeWidth={3} />
            </ToastClose>
          </Toast>
        )}
      </ToastRegion>
    </ThemeRoot>
  )
}

export { adminDemoAgent }
export default AdminDemo
