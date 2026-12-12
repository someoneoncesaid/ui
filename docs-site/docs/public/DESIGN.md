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
  - apple
  - field
  - canvas
  - rednote
  - jike
  - xiaoyuzhou
  - cherry
  - board
  - native
source: "packages/ui/src/theme.css"
---

# Oncesaid UI Theme

> 各色调的完整设计说明（要点与色板）已按色调拆分到 [`design/`](./design/) 目录：white、paper、ink、klein、apple、field、canvas、rednote、jike、xiaoyuzhou、cherry、board、native 各一份；本文仅保留跨色调契约与各色调摘要。

本文件是使用 @oncesaid/ui 构建产品时的视觉实现契约，面向设计师与编码智能体。它描述默认主题的语义角色、尺寸与状态规则；主题 CSS（`theme.css` 与 `styles/tokens.css`）仍是最终事实来源。本文与已安装包不一致时，以包内 CSS 为准。文档站「设计规范」栏目（`/design/`）是本文的人读可视化版本，两者由同一套 token 驱动；仓库内以本文与源码为准，文档站仅作呈现。

规范速览：

- **色彩**：语义角色 token（`--tile-*`），明暗共用同一变量名。
- **间距**：4px 基准八级刻度，按方向（水平/垂直/内间距）与场景（页面/模块/浮窗/组件内）双轴选档。
- **尺寸**：sm 36 / md 44（默认）/ lg 50 三档，同一排控件必须同档。
- **圆角**：四级基础值 + 同心递减；贴边内层递减，浮动控件保留自身 token。
- **布局**：间距一层负责；外壳、顶栏与主区共用一条左缘基准。
- **响应式**：1480 内容上限、1050 降列、760 外壳收起、640 浮层单列、620 表格折叠五个主尺寸点。

## Setup

安装 `@oncesaid/ui`（需要 React 19），在应用入口引入组件样式，并用 `ThemeRoot` 建立整页主题作用域：

```tsx
import { ThemeRoot } from "@oncesaid/ui"
import "@oncesaid/ui/components.css"

;<ThemeRoot tone="white" appearance="light">
  {children}
</ThemeRoot>
```

- `tone` 取 `white | paper | ink | klein | apple | field | canvas | rednote | jike | xiaoyuzhou | cherry | board | native`，默认 `white`；`appearance` 取 `light | dark`，`white` 未指定时跟随系统偏好。非默认色调的 token 与表现层各自拆为单独引入的 CSS 文件（`@oncesaid/ui/theme-<tone>.css`，在 `components.css` 之后引入），默认包仅含 `white`。
- 作用域负责定义 `--tile-*` 角色色并映射为 ui-sdk 的 `--ui-*` 桥接变量（背景、前景、边框、主色、焦点环、遮罩、阴影、圆角 18px、间距基数 4px、字号 14px）。组件代码只读语义 token，不按明暗分支。
- `components.css` 按顺序导入 theme、tokens、base 与各组件样式；后加载的规则可能覆盖基础样式，改样式时沿导入顺序确认最终生效值。

## Design Direction

- 界面平静、现代，层级清晰：优先用留白、字体与表面层级建立秩序，而不是装饰。
- 默认 `white` 主题以中性灰阶为主操作色（主按钮为墨色填充），强调色只在 `paper`/`ink`/`klein`/`field` 等色调中才有彩色形态；成功、警告、危险只表达语义状态。
- `field` 是仪器风色调：白画布、浅灰机身、发丝线、无投影，颜色只落在黑色小屏与信号点上；深色为常亮屏幕模式。详见 [design/field.md](./design/field.md)。
- `canvas` 是编辑器画布风色调：灰绿纸面、发丝线面板、墨色主操作，橙色只作选中光标。详见 [design/canvas.md](./design/canvas.md)。
- `xiaoyuzhou` 是音频卡片风色调：浅蓝纸底、纯白纸面、播放蓝胶囊（纯 sky 只作图形，带字强调加深一档）、页顶天光雾。详见 [design/xiaoyuzhou.md](./design/xiaoyuzhou.md)。
- `cherry` 是暖纸笔记风色调：暖纸底、石墨字、发丝线分隔、无阴影，樱桃红只给可点/选中字形与光标。详见 [design/cherry.md](./design/cherry.md)。
- `board` 是协作画布风色调：白画布点阵、浅浮影画框、蓝选框、墨色胶囊主按钮，五色只落在光标与名牌上。详见 [design/board.md](./design/board.md)。
- `native` 是系统原生风色调：暖白画布配天光雾、磨砂玻璃面板，琥珀只作当前标记。完整规范见 [design/native.md](./design/native.md)。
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

间距基数为 `--space-1: 0.25rem`（4px 节奏），刻度：1/2/3/4/5/6/8/12 = 4/8/12/16/20/24/32/48px。布局优先使用刻度内的 gap 与 padding，不要随手写一次性数值；5px 菜单内距、10px 图文间距、11px 选项左距等是既有局部几何规则，沿用同类组件，不要扩为全局档位，也不要强行取整。

### Spacing by direction

| 方向 | 紧凑 | 常用 | 宽松 | 取法 |
| --- | --- | --- | --- | --- |
| 水平（并排兄弟） | `--space-2` 8px | `--space-3` 12px | `--space-4` 16px | 多列/标签组 8；图文与控件组 12；工具栏分组 16；拉开层级才用 24 |
| 垂直（上下兄弟） | `--space-1` 4px | `--space-2` 8px、`--space-4` 16px | `--space-6` 24px | 标题配说明 4；字段与紧凑行 8；Stack 组间距 16；页面模块纵向 24；大区段分隔 32/48 |
| 组件内间距 | 横 12px | 纵 8px | 主体内距 24px | 输入横内距 12；浮层内容 16（`--space-4`）；Dialog/Panel 主体 24；按钮按尺寸配套，不套输入内距 |

### Spacing by scene

| 层级 | 位置 | 取值 |
| --- | --- | --- |
| 页面 | 工作区外距；主区内距（窄屏）；侧栏内距 | `--space-3` 12px；`--space-6` 24px（窄屏 `--space-4` 16px）；纵 24 / 横 16、宽 224px |
| 页面 | 内容上限与对齐 | 主区上限 1480px 居中，顶栏共用同一基准（见下「外壳对齐」） |
| 模块 | Panel 体部与 Stat 内距；头/脚内距；Stack 组间距 | `--space-6` 24px；纵 16 / 横 24；8（sm）/16（默认）/24（lg），Grid 16，Inline 12 |
| 浮窗 | Popover 内容内距；Dialog/Drawer 主体；浮层锚点距 | `--space-4` 16px；`--space-6` 24px；8px（Combobox/Autocomplete `sideOffset`），Menu 内距 5px 为同心例外 |
| 组件内 | 输入横内距；图标与文字；标题与说明；Badge 横内距 | `--space-3` 12px；`--space-2` 8px；`--space-1` 4px；`--space-2` 8px |

### Nesting ownership

同一方向只由一层负责：边缘留白二选一（容器 padding 或子项 margin），兄弟间距归 Stack 的 gap，容器 padding 只管边缘。常用嵌套链：主区内距 24 → Panel 体部内距 24、组间距 16 → 控件内距 12。对齐共享边缘：行内控件居中，分组靠左/靠右，两端拉开用 `space-between`；分隔线（`--line-faint`）只出现在 Panel 头/脚、表头等结构边界，两侧留白按组间距执行。普通分组优先用间距表达层级。

### Shell alignment

工作区、顶栏与主区共用一条内容左缘基准（顶栏标题左缘与主区内容/首张卡片左边缘同线）：主区内容上限由 `--app-content-max`（1480px）统一提供，顶栏左内距用 `max(--space-6, calc((100% - var(--app-content-max)) / 2 + var(--space-6)))` 同步居中偏移，超宽屏下标题不贴左、与内容同线；顶栏下边框仍满工作区宽。

### Control sizes

控件高度、按钮与输入类共用同一三档（`--size-sm` → `--control-height-sm` 等）：

| 档位 | 高度 token | 高度 | 按钮横内距 | 输入横内距 | 圆角 | 场景 |
| --- | --- | --- | --- | --- | --- | --- |
| sm | `--size-sm` | 36px | `--space-3` 12px | 12px | `--radius-row` 15px | 工具栏同排、列表操作 |
| md（默认） | `--size` | 44px | `--space-4` 16px | 12px | `--radius-control` 18px | 表单字段、默认按钮与选择器 |
| lg | `--size-lg` | 50px | `--space-5` 20px | 12px | `--radius-control` 18px | 强调操作、空状态主行动 |

- 三档共同保持 14px 字号（`--control-text-size` / `--text-sm`）、行高 1.4 与 `--space-2` 8px 图文间隙；输入横内距恒 `--space-3` 12px，不随档放大；图标按钮为该档高度的正方形。
- **同一排控件必须同档**：工具栏搜索 + 筛选触发器 + 操作按钮统一 sm；表单区输入、选择器与按钮统一 md。不要混排 36 与 44，也不要用 transform 缩放冒充小号。
- 已支持 `size` 的控件：`ThemeButton`、`Input`、`Search`（`size="sm" | "md" | "lg"`，默认 md 且不输出 `data-size`）；选项行 `--size-item` 36px。Select/Combobox/DatePicker/Textarea 目前只有 md 一档，需要同高的小工具栏场景时改用按钮触发等替代控件。
- Avatar（28/36/48/88）与 Switch 为独立几何序列，不套用三档，但应与所在行控件对齐。

### Responsive breakpoints

断点只在结构变化时设置；同一断点内的数值变化只取既有 token：

| 尺寸点 | 结构变化 | 数值变化 |
| --- | --- | --- |
| 1480（连续上限） | 主区内容列封顶居中；顶栏内距同步偏移 | 主区内距恒 24px |
| ≤1050 | 栅格 4 列 → 2 列、3 列 → 2 列 | 间距仍 `--space-4` 16px |
| ≤760 | 侧栏隐藏改抽屉导航，工作区贴边清零外距/圆角 | 抽屉宽 `min(280px, calc(100vw − 24px))`、内距 `--space-5` 20px；主区横内距 → 16px；Panel/Stat 内距 → 16px；栅格 → 1 列；Stat 数值字号 → `--text-xl` |
| ≤640 | Drawer 侧边近全宽；Calendar/DatePicker 双月改单月纵向堆叠 | Drawer 宽 `calc(100vw − 12px)`、边缘圆角 → `--radius-control` 18px、内距 → `--space-5` 20px；双月 gap `--space-4` |
| ≤620 | 表格折叠：取消横向滚动容器，单元格堆叠、操作独立成行；表头变可横滑排序条（全选格固定宽 52px） | 排序条内距纵 `--space-1`、横 `--space-2` |

组件级微调点（只收紧局部间距，不改结构）：≤520 Accordion 触发行最小高度 68px 且字号升 `--text-md`；≤480 Toast 区域贴边居中换行、Command 行内距收紧；≤420 Timeline 项尾内距 `--space-2`；≤380 SegmentedControl 项横内距 10px；≤360 OTP 组间隙 6px 而槽高保持 44px。

连续自适应（无断点）：浮层用视口约束宽度/高度（如 `min(560px, calc(100vw − 32px))`、浮层最大高度为可用视口高并可翻侧）；工具栏搜索框 `flex: 0 1 264px` 可缩、控件靠换行而非压缩；桌面表格横滑发生在滚动容器内（≤620 才折叠），页面本身不横向滚动；侧栏 72px 折叠轨道为手动状态，不由视口自动触发。

相关控件成组排布；容器尺寸服从内容；窄屏必须明确选择换行、截断或滚动中的一种行为；长单词允许换行（`overflow-wrap: anywhere`），不挤压图标与操作区。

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
- `field` 色调把四级值收紧为 Row 8 / Control 10 / Popup 12 / Surface 12px（在 `theme-field.css` 中声明并覆盖 tokens.css 的默认值），其余几何与同心递减规则不变。
- `xiaoyuzhou` 色调把四级值设为 Row 16 / Control 20 / Popup 24 / Surface 24px（大卡与行内纸面同为 24px），主/次按钮另呈胶囊（999px）；封面类方形素材的圆角按边长 × 0.22 并加 0.5px 淡描边，是应用组合约定，不进 token。
- `cherry` 色调把四级值设为 Row 6 / Control 8 / Popup 10 / Surface 10px（分别对应表格外框、代码块与面板的笔记几何）；标签胶囊与搜索胶囊保持 999px，是应用组合约定。
- `board` 色调把四级值设为 Row 6 / Control 8 / Popup 16 / Surface 16px（字段与分段收紧、画框与浮层 16px），主/次按钮另呈胶囊（999px）；分段轨道 8px、选中白块 6px 由表现层收口，便利贴圆角 4px、图标块边长 × 0.25 是应用组合约定，不进 token。
- `native` 色调把四级值设为 Row 24 / Control 20 / Popup 26 / Surface 28px（大面板贴近 Hero 28、列表面板 26、瓷砖 24；8–24px 之间不设卡片圆角），主/次按钮另呈胶囊（999px）。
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
- **表单**：用库字段组件（Field 体系），背景/文字/占位/边框/焦点/错误/禁用保持一致。字段获得焦点时靠主文字色边框反馈（去 outline 与阴影），错误时为危险色边框与错误文字；只读不等于禁用，保留可读性。字段尺寸默认 md 三档同高；工具栏中的搜索用 `Search size="sm"` 与筛选触发器、操作按钮同排同高（见 Layout 的 Control sizes）。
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

### Cursor

光标只表达可达性与进行状态，按职责选用既有取值，不为同一职责另造：可点击/可交互元素 `pointer`；文本编辑 `text`（原生）；静态内容 `default`；禁用 `not-allowed`；处理中 `progress`；可拖拽 `grab`、拖拽中 `grabbing`。`pointer` 只出现在键盘同样可触发的元素上；禁用必须同时有 `disabled` 语义与视觉减弱，不只靠光标提示。

### Hover

悬停只动颜色（填充、边框、文字 alpha），不动宽高、变换与间距，避免锚点与底板跳动；仅在 `(hover: hover) and (pointer: fine)` 下生效，触屏不粘滞。悬停可与按下/展开叠加判定，键盘高亮（highlighted）必须与已选（selected）可分辨；禁用与 pending 不响应悬停，只读保留可读性。

### Focus

普通交互元素 `:focus-visible` 显示 2px outline（偏移 2px，强调色系），优先于加粗边框以避免布局抖动；浮层锚点（`aria-haspopup`、combobox）悬停/按下时保持几何稳定只变色。输入类控件（Input/Textarea/Search 等）例外：`focus-within` 时主文字色边框反馈并去除 outline 与阴影光晕，错误时以危险色优先，不再叠加通用焦点环。Dialog/Drawer 打开时焦点进入、关闭回触发器，退出中的浮层不可聚焦与操作。

### Icons

普通图标 16px（`--size-icon`），`currentColor` 跟随文字色（默认 `--muted`/前景，聚焦或选中转 `--ink` 或强调色），不拉伸变形，容器 `flex: none`。库内图标为手绘 SVG（viewBox 16/18，描边 1.5–1.75）；业务代码用 Lucide 行内同样 16px（界面描边 2.25，细小字形可用 3），同排图标描边保持一致。14px 为拇指/勾选小标记档；18–24px 仅独立陈列（空状态、引导）使用。纯图标按钮必须有 `aria-label`，装饰图标加 `aria-hidden="true"`，方向图标经 `data-mirror` 随 RTL 镜像。

### Accessibility

键盘可达与焦点可见是硬性要求；最小目标为 sm 36px（选项行 36px，图标按钮边长等于所在档高度）；文字三级与语义色在各公开色调的明暗外观下须可辨认（测试覆盖对比度检查）；`prefers-reduced-motion` 下时长 token 归零、位移与缩放取消；布局使用逻辑属性以适配 RTL；悬停不得作为唯一操作路径，触屏与键盘须能获得同等状态反馈。

## Do

- 先用库组件与其文档化变体，再考虑自定义原语。
- 实现一律走语义 token；原始值只用于设计交付、验收参考与迁移。
- 同一 token 明暗共用，让 CSS 解析当前值，不在组件里按模式分支。
- 用内容顺序、间距、字号与表面层级建立秩序；强调色只用于有意义的强调，状态色只表状态。
- 分隔线克制使用，普通分组优先用间距。
- 同一排控件取同一尺寸档；响应式断点只在结构变化（降列、收起外壳、浮层单列、表格折叠）时设置，数值取既有 token。
- 保持选中、加载、无效、禁用等状态可见且可达。

## Don't

- 不要在有 token 可用时写死颜色、阴影、圆角或间距；不要用裸色板类名代替语义表面/内容 token。
- 不要只靠颜色传达状态或层级。
- 不要在同一视图混用无关的圆角、内距或 elevation 系统；不要让静态内容看起来可交互（无谓 hover/按压效果）。
- 不要滥用卡片、边框、徽章、图标、强调色与重型嵌套表面。
- 不要混排不同高度档的控件，或用 transform 缩放控件冒充小号；不要为单个断点发明新的间距/高度数值。
- 不要用无障碍不友好的自定义标记绕过组件行为（焦点、键盘、读屏）。
- 不要为每个组件增加新的装饰语言——新组件先找同类组件沿用尺寸、状态与动效。

## Source of Truth

- 设计规范文档（人读可视化版，按专题拆分）：`docs-site/docs/design/`（色彩、字体、圆角、阴影、间距、布局、光标、悬停与焦点、动效、图标、无障碍）；总览页提供本文件的下载副本（构建时由 `docs-site/scripts/copy-design-md.mjs` 从仓库根同步到文档静态资源，勿直接改副本）。
- 主题角色色、控件高度、按钮基础：`packages/ui/src/theme.css`（仅含基础与默认 `white`）；非默认色调的角色色与表现层：`packages/ui/src/styles/theme-paper.css`、`theme-ink.css`、`theme-klein.css`、`theme-apple.css`、`theme-field.css`、`theme-canvas.css`、`theme-rednote.css`、`theme-jike.css`、`theme-xiaoyuzhou.css`、`theme-cherry.css`、`theme-board.css`、`theme-native.css`（按需在 `components.css` 之后引入，package exports 见 `packages/ui/package.json`）
- 组件别名、间距/圆角/字号/阴影/动效 token：`packages/ui/src/styles/tokens.css`
- 各组件具体规则：`packages/ui/src/styles/*.css`（`components.css` 为导入顺序总览）
- 视觉规范与验收清单：`VISUAL_GUIDELINES.md`
- 逐组件对齐记录：`arc-alignment.md`（历史记录，非契约）
- 自动检查夹具：`tests/fixtures/arc-*.json`、`tests/theme.test.mjs` 及各浏览器套件

当本文与已安装的包不一致时，以包内 theme CSS 与现行源码为准。
