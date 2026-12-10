---
name: Oncesaid UI Theme
library: "@oncesaid/ui"
styles: "@oncesaid/ui/components.css"
modes:
  - light
  - dark
tones:
  - white
  - paper
  - ink
  - klein
source: "packages/ui/src/theme.css"
---

# Oncesaid UI Theme

本文件是使用 @oncesaid/ui 构建产品时的视觉实现契约，面向设计师与编码智能体。它描述默认主题的语义角色、尺寸与状态规则；主题 CSS（`theme.css` 与 `styles/tokens.css`）仍是最终事实来源。本文与已安装包不一致时，以包内 CSS 为准。

## Setup

安装 `@oncesaid/ui`（需要 React 19），在应用入口引入组件样式，并用 `ThemeRoot` 建立整页主题作用域：

```tsx
import { ThemeRoot } from "@oncesaid/ui"
import "@oncesaid/ui/components.css"

;<ThemeRoot tone="white" appearance="light">
  {children}
</ThemeRoot>
```

- `tone` 取 `white | paper | ink | klein`，默认 `white`；`appearance` 取 `light | dark`，`white` 未指定时跟随系统偏好。
- 作用域负责定义 `--tile-*` 角色色并映射为 ui-sdk 的 `--ui-*` 桥接变量（背景、前景、边框、主色、焦点环、遮罩、阴影、圆角 18px、间距基数 4px、字号 14px）。组件代码只读语义 token，不按明暗分支。
- `components.css` 按顺序导入 theme、tokens、base 与各组件样式；后加载的规则可能覆盖基础样式，改样式时沿导入顺序确认最终生效值。

## Design Direction

- 界面平静、现代，层级清晰：优先用留白、字体与表面层级建立秩序，而不是装饰。
- 默认 `white` 主题以中性灰阶为主操作色（主按钮为墨色填充），强调色只在 `paper`/`ink`/`klein` 等色调中才有彩色形态；成功、警告、危险只表达语义状态。
- 圆润几何、细边框、轻阴影：控件圆角大、填充靠明度与边框区分重要性。
- 优先组合库组件（及其简化 props），不要先造自定义原语或覆盖默认样式。
- 交互必须可键盘操作、焦点可见；动效用于解释位置、选中与展开变化——起步快、收敛柔和、无过冲。
- 同一 token 在明暗下解析不同值，界面靠语义变量自动适配。

## Colors

产品代码使用语义 token。原始值仅用于设计交付与视觉验收，不要在组件内按模式写死颜色。

| 角色 | 主题 token | 组件别名（`tokens.css`） | white 亮 | white 暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| 画布 | `--tile-bg` | `--paper` | `oklch(100% 0 0)` | `oklch(19% 0 0)` | 页面背景 |
| 基础表面 | `--tile-surface` | `--surface-1` | `oklch(100% 0 0)` | `oklch(21.5% 0 0)` | 卡片、静态容器 |
| 抬升表面 | `--tile-surface-raised` | `--surface-2` | `oklch(100% 0 0)` | `oklch(24% 0 0)` | 浮层、抬升卡片 |
| 次级填充 | `--tile-surface-2` | `--surface-3`、`--tint` | `oklch(97.8% 0 0)` | `oklch(26% 0 0)` | 嵌套区域、hover 填充 |
| 主文字 | `--tile-ink` | `--ink` | `oklch(15% 0 0)` | `oklch(96% 0 0)` | 主内容 |
| 次文字 | `--tile-ink-2` | `--muted` | `oklch(46% 0 0)` | `oklch(77% 0 0)` | 支持性内容、次级图标 |
| 弱文字 | `--tile-ink-3` | `--quiet` | `oklch(59% 0 0)` | `oklch(64% 0 0)` | 占位、弱提示 |
| 普通边框 | `--tile-border` | 直接引用 | `oklch(93.5% 0 0)` | `oklch(29% 0 0)` | 组件边界 |
| 控件边框 | `--tile-control-border` | `--line` | `oklch(82% 0 0)` | `oklch(40% 0 0)` | 输入框等字段边界（需 3:1） |
| 按钮细边框 | `--tile-button-border` | `--line-button` | `oklch(93.5% 0 0)` | `oklch(29% 0 0)` | 有填充与静止影的按钮发丝边 |
| 分隔线 | `--tile-rule` | `--line-faint` | `oklch(96.5% 0 0)` | `oklch(25% 0 0)` | 安静的结构分隔 |
| 强调 | `--tile-accent` | `--accent` | `oklch(33% 0 0)` | `oklch(80% 0 0)` | 链接、焦点、强调（white 为中性色） |
| 强调悬停/浅底/反色字 | `--tile-accent-hover` / `-tint` / `-ink` | `--accent-hover` 等 | `oklch(24% 0 0)` / 33% 的 10% 透明 / 白 | `oklch(91% 0 0)` / 80% 的 13% 透明 / `oklch(19% 0 0)` | 强调控件的各状态 |
| 选中填充/标记 | `--tile-selection-fill` / `-glyph` | `--selection-fill` / `-glyph` | `oklch(23% 0 0)` / 白 | `oklch(93% 0 0)` / `oklch(19% 0 0)` | 已选填充与其上的标记 |
| 危险 | `--tile-danger`（及 `-tint`） | `--danger` | `oklch(53% 0.18 10)` | `oklch(71% 0.155 8)` | 错误与破坏性操作 |
| 成功/警告 | `--tile-success` / `--tile-warning` | 直接引用 | `oklch(50% 0.12 162)` / `oklch(55% 0.12 68)` | `oklch(79% 0.14 162)` / `oklch(83% 0.12 78)` | 积极结果与注意提示 |
| 遮罩 | `--tile-overlay` | `--backdrop` | `rgb(15 23 42 / 32%)` | 同左 | 模态背后的内容压暗 |

悬停、按压、浅填充等派生色由 `color-mix()` 从角色色推导，不要另写一套公式或新色值。浮层阴影优先用 `var(--tile-shadow-floating, var(--shadow-float))`，保留明暗适配。

## Typography

字体栈来自 `--tile-font-sans`（white 优先 Inter Variable，其余色调为系统中文回退栈），等宽用 `--tile-font-mono` / `--mono`。声明字体不等于已加载字体文件，不要在单个组件里引入新字体。

| Token | 值 | 用途 |
| --- | --- | --- |
| `--text-xs` | 12px | 元信息、快捷键、弱提示 |
| `--text-sm` | 14px | 控件、菜单、说明文字（默认正文） |
| `--text-md` | 16px | 普通正文、小标题、浮层标题 |
| `--text-lg` | 18px | 页面标题档 |
| `--text-xl` | 22px | 统计大数值等强调数字 |
| `--text-2xl` | 28px | 统计大数值 |

- 控件与浮层正文行高 `1.4`（14px 对应 19.6px）；主题容器基础字号 14px/1.5，组件作用域基础字号 16px，新增组件须显式选文字 token。
- 字重：正文 400，按钮与标签通常 500，页面标题 600。
- 变化的数字、计数与价格使用等宽数字（`tabular-nums`）；标题用句首大写（Sentence case），避免全大写标签。
- 图标默认 16px（`--size-icon`），跟随文字色，不得挤压变形；功能性方向箭头在 RTL 下经 `data-mirror` 镜像，播放类图标保持不镜像。

## Layout

间距基数为 `--space-1: 0.25rem`（4px 节奏），刻度：1/2/3/4/5/6/8/12 = 4/8/12/16/20/24/32/48px。

- 布局优先使用刻度内的 gap 与 padding，不要随手写一次性数值；5px 菜单内距、10px 图文间距、11px 选项左距等是既有局部几何规则，沿用同类组件，不要扩为全局档位，也不要强行取整。
- 相关控件成组排布；同方向不要父子双重内距；宽阅读区约束最大宽度（如主内容区 1480px），容器尺寸服从内容。
- 控件高度三档：紧凑 36px（`--control-height-sm`）、标准 44px（`--control-height`）、大 50px（`--control-height-lg`）；选项行高 36px。普通输入框水平内距 12px，浮层内容多为 16px，Dialog 主体 24px。
- 对齐共享边缘：顶栏与主区共用同一内距基准（24px），标题、工具栏、表格左缘对齐同一条线。
- 窄屏必须明确选择换行、截断或滚动中的一种行为；长单词允许换行（`overflow-wrap: anywhere`），不挤压图标与操作区。

## Shapes

圆角四级基础值 + 同心递减：

| 层级 | Token | 默认值 | 常见用途 |
| --- | --- | --- | --- |
| Row | `--radius-row` | 15px | 小行、页签、局部底板 |
| Control | `--radius-control` | 18px | 按钮、输入框、Tooltip |
| Popup | `--radius-popup` | 26px | 菜单、Combobox、Popover、Toast |
| Surface | `--radius-surface` | 34px | ThemeRoot、Dialog、大容器 |
| Pill/圆 | `999px` / `50%` | — | 胶囊、圆形标记 |

- 同心规则：`内圆角 = max(0px, 外圆角 − 内距 − 边框)`。例：菜单外框 26px、内距 5px、边框 1px → 选项 20px；Combobox 选项 21px；Select 内容圆角为 `calc(--radius-control + 2px)` = 20px、选项 14px。
- 内层表面通常比外层小一档并与之相关；不要让有可见等距内嵌的两个表面使用同一圆角。
- Drawer 等贴边容器使用边缘专用圆角（如桌面 22px、窄屏 18px；底部面板顶部 34px），不要机械套用四级值。
- 四级值是选型基础，不能替代每个部件的几何规则；已有字号、阴影与禁用表现存在分层，改动时沿 CSS 导入顺序确认最终覆盖。

## Elevation and Depth

- 静态控件用 `--shadow-1` / `--shadow-drop`；可操作卡片用 `--shadow-2`；浮层（菜单、Popover、Dialog）用 `--tile-shadow-floating`（回退 `--shadow-float`）。主题角色阴影（`--tile-shadow-resting/raised/floating`）与通用别名不处处等价，新增浮层沿用现写法，不要复制另一组数值。
- 边框表达结构（输入边、分割线、表格线、选中态），阴影表达抬升；输入框保留 1px 实边框（边界需可感知），不要用加粗边框表示焦点或选中。
- 已有阴影可能自带细描边环，叠加前检查是否与实边框重复；不要给带 elevation 的组件再堆自定义阴影。
- 强制颜色模式下所有 `box-shadow` 被移除：以影环代替边框的容器（工作区）须保留 `1px solid transparent` 边框兜底。
- 内容图片用纯黑/纯白 10% 内描边（`outline: 1px solid oklch(0 0 0 / 0.1)`，暗色换白），不要用带色相的近黑；透明底插画除外。

## Components

- **按钮**：语义变体 `primary`（墨色填充，主操作，每上下文一个）、`secondary`（替代）、`ghost`（低强调）、`danger`（破坏性）；尺寸 sm/md/lg。优先选现有变体，不要逐个重绘按钮。成组按钮用 `ButtonGroup`（共享外框与移动高亮，逐个保留各自禁用/加载状态）。
- **卡片与表面**：`ThemeRoot`/`Panel`/`Stat` 等用表面层级与间距建秩序，先于边框；Panel 内部以分隔线分区。（`Panel`/`Stat` 为 demo 本地布局组件，不属于 `@oncesaid/ui` 公开导出。）
- **表单**：用库字段组件（Field 体系），背景/文字/占位/边框/焦点/错误/禁用保持一致。字段获得焦点时靠主文字色边框反馈（去 outline 与阴影），错误时为危险色边框与错误文字；只读不等于禁用，保留可读性。
- **状态**：成功/警告/危险仅用于对应语义，并配文字或可访问标签，不要只靠颜色传达状态。
- **浮层**：Dialog、Drawer、BottomSheet、Popover、Menu、Tooltip 等用库组件，保留焦点圈定与返回、Escape、碰撞翻侧等行为，不要用自定义 div 绕过。
- **复合组件**：优先用简化 props（`options`、`items`、`label` 等组合 API）拼装；确需自定义结构时使用同名的子部件导出，保留角色与键盘交互。菜单类选项的选中标记、选中底板等部件几何按 Shapes 的同心规则。

## Interaction

- 状态由真实 ARIA、原生属性与 SDK `data-*` 属性匹配：默认、悬停（仅 `(hover: hover) and (pointer: fine)`，触屏上不 latch）、按压（普通按钮按测量宽度缩放，浮层锚点保持几何稳定）、焦点可见（2px outline + 2px offset；字段改为边框变色）、打开、高亮（键盘/指针指向，与已选区分）、已选/勾选、无效、只读、禁用（无统一不透明度，按组件克制减弱）、加载中（阻止重复操作，尺寸稳定）。
- 动效 token：时长 `--duration-instant/fast/standard/slow/spring` = 120/160/240/480/580ms；曲线 `--ease-standard`（`cubic-bezier(0.22, 1, 0.36, 1)`）、`--ease-enter`、`--ease-exit`，以及无过冲的临界阻尼 `linear()` 弹簧（`--ease-spring`，配 580ms）。不要把所有动画都设为 580ms。
- 浮层沿实际出现方向轻微位移与缩放（进入慢于退出），退出期间不可操作；指示器首次布局直接到位，后续切换滑动，尺寸/滚动/RTL 变化时重校准；连续反向操作从当前位置续接。
- 所有交互元素须有可见焦点，图标钮与触摸目标不小于 32–44px 并有可访问名称；自带按压状态的控件设置 `-webkit-tap-highlight-color: transparent`。
- 滚动容器（弹窗、抽屉、菜单、侧边栏、表格区）加 `overscroll-behavior: contain`，避免滚动链式传导到页面。
- 遵循 `prefers-reduced-motion`：取消位移、缩放与装饰运动（部分浮层保留约 120ms 淡入淡出）；生成动画的退出元素必须立即不可交互、不重复读屏。

## Do

- 先用库组件与其文档化变体，再考虑自定义原语。
- 实现一律走语义 token；原始值只用于设计交付、验收参考与迁移。
- 同一 token 明暗共用，让 CSS 解析当前值，不在组件里按模式分支。
- 用内容顺序、间距、字号与表面层级建立秩序；强调色只用于有意义的强调，状态色只表状态。
- 分隔线克制使用，普通分组优先用间距。
- 保持选中、加载、无效、禁用等状态可见且可达。

## Don't

- 不要在有 token 可用时写死颜色、阴影、圆角或间距；不要用裸色板类名代替语义表面/内容 token。
- 不要只靠颜色传达状态或层级。
- 不要在同一视图混用无关的圆角、内距或 elevation 系统；不要让静态内容看起来可交互（无谓 hover/按压效果）。
- 不要滥用卡片、边框、徽章、图标、强调色与重型嵌套表面。
- 不要用无障碍不友好的自定义标记绕过组件行为（焦点、键盘、读屏）。
- 不要为每个组件增加新的装饰语言——新组件先找同类组件沿用尺寸、状态与动效。

## Source of Truth

- 主题角色色、控件高度、按钮基础：`packages/ui/src/theme.css`
- 组件别名、间距/圆角/字号/阴影/动效 token：`packages/ui/src/styles/tokens.css`
- 各组件具体规则：`packages/ui/src/styles/*.css`（`components.css` 为导入顺序总览）
- 视觉规范与验收清单：`VISUAL_GUIDELINES.md`
- 逐组件对齐记录：`arc-alignment.md`（历史记录，非契约）
- 自动检查夹具：`tests/fixtures/arc-*.json`、`tests/theme.test.mjs` 及各浏览器套件

当本文与已安装的包不一致时，以包内 theme CSS 与现行源码为准。
