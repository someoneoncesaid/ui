const teamMembers = [
  {
    name: "陈思远",
    initials: "SY",
    role: "产品负责人",
    team: "产品设计",
    tone: "blue",
  },
  {
    name: "林予安",
    initials: "YA",
    role: "前端工程师",
    team: "研发团队",
    tone: "purple",
  },
  {
    name: "周可欣",
    initials: "KX",
    role: "体验设计师",
    team: "产品设计",
    tone: "orange",
  },
  {
    name: "许知行",
    initials: "ZX",
    role: "后端工程师",
    team: "研发团队",
    tone: "green",
  },
  {
    name: "李慕白",
    initials: "MB",
    role: "运营负责人",
    team: "市场运营",
    tone: "pink",
  },
  {
    name: "苏晚晴",
    initials: "WQ",
    role: "数据分析师",
    team: "市场运营",
    tone: "slate",
  },
]

type ProjectStatus = "进行中" | "待启动" | "已完成" | "已暂停"
type Project = {
  id: string
  name: string
  description: string
  team: string
  owner: string
  status: ProjectStatus
  priority: "高" | "中" | "低"
  progress: number
  due: string
  budget: number
}

const initialProjects: Project[] = [
  {
    id: "PRJ-001",
    name: "官网体验升级",
    description: "重新梳理产品表达，优化官网浏览与注册体验。",
    team: "产品设计",
    owner: "陈思远",
    status: "进行中",
    priority: "高",
    progress: 72,
    due: "2026-12-12",
    budget: 58000,
  },
  {
    id: "PRJ-002",
    name: "客户服务工作台",
    description: "统一客户资料与工单处理，缩短客服响应时间。",
    team: "研发团队",
    owner: "林予安",
    status: "进行中",
    priority: "高",
    progress: 48,
    due: "2026-12-18",
    budget: 92000,
  },
  {
    id: "PRJ-003",
    name: "年度品牌计划",
    description: "制定下一年度的品牌传播节奏与内容主题。",
    team: "市场运营",
    owner: "李慕白",
    status: "待启动",
    priority: "中",
    progress: 0,
    due: "2026-12-25",
    budget: 36000,
  },
  {
    id: "PRJ-004",
    name: "组件库 2.0",
    description: "沉淀统一的组件、交互规范与无障碍基线。",
    team: "产品设计",
    owner: "周可欣",
    status: "进行中",
    priority: "高",
    progress: 86,
    due: "2026-12-09",
    budget: 45000,
  },
  {
    id: "PRJ-005",
    name: "数据看板重构",
    description: "整合业务指标，补齐数据口径与导出能力。",
    team: "研发团队",
    owner: "许知行",
    status: "进行中",
    priority: "中",
    progress: 35,
    due: "2026-12-22",
    budget: 68000,
  },
  {
    id: "PRJ-006",
    name: "用户访谈第三期",
    description: "围绕团队协作与权限管理开展深度访谈。",
    team: "产品设计",
    owner: "陈思远",
    status: "已完成",
    priority: "低",
    progress: 100,
    due: "2026-12-02",
    budget: 12000,
  },
  {
    id: "PRJ-007",
    name: "开放平台接口",
    description: "提供项目数据的标准接口与开发者文档。",
    team: "研发团队",
    owner: "许知行",
    status: "已暂停",
    priority: "中",
    progress: 24,
    due: "2026-12-28",
    budget: 76000,
  },
  {
    id: "PRJ-008",
    name: "冬季增长活动",
    description: "通过产品内容与社区活动触达新的团队用户。",
    team: "市场运营",
    owner: "苏晚晴",
    status: "进行中",
    priority: "中",
    progress: 62,
    due: "2026-12-16",
    budget: 28000,
  },
  {
    id: "PRJ-009",
    name: "权限体系优化",
    description: "完善成员、项目与工作区三个层级的权限。",
    team: "研发团队",
    owner: "林予安",
    status: "待启动",
    priority: "高",
    progress: 0,
    due: "2027-01-08",
    budget: 54000,
  },
  {
    id: "PRJ-010",
    name: "帮助中心迁移",
    description: "迁移现有文章并重新组织帮助中心的信息结构。",
    team: "市场运营",
    owner: "李慕白",
    status: "已完成",
    priority: "低",
    progress: 100,
    due: "2026-11-28",
    budget: 18000,
  },
  {
    id: "PRJ-011",
    name: "移动端导航改版",
    description: "改进小屏幕上的页面导航与任务切换体验。",
    team: "产品设计",
    owner: "周可欣",
    status: "待启动",
    priority: "中",
    progress: 0,
    due: "2027-01-06",
    budget: 32000,
  },
  {
    id: "PRJ-012",
    name: "运营周报自动化",
    description: "定期汇总运营数据，减少重复整理工作。",
    team: "市场运营",
    owner: "苏晚晴",
    status: "已完成",
    priority: "低",
    progress: 100,
    due: "2026-11-30",
    budget: 16000,
  },
]

const projectStatuses: ProjectStatus[] = [
  "进行中",
  "待启动",
  "已完成",
  "已暂停",
]
const projectTeams = ["产品设计", "研发团队", "市场运营"]
const storageKey = "themeui-admin-projects-v1"

export {
  initialProjects,
  projectStatuses,
  projectTeams,
  storageKey,
  teamMembers,
}
export type { Project, ProjectStatus }
