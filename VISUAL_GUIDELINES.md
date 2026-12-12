# oncesaid UI 视觉规范

本规范供新增组件、扩展变体和视觉评审使用。依据 2026-12-09 的本地源码整理；数值表示当前实现，不代表所有组件已完成浏览器验收。px 对照值以根字号 16px 为前提。

## 1. 整体风格

以中性灰阶、圆润几何、细边框和轻阴影建立层级。默认主题中的主要操作也使用中性色；危险、成功、警告才使用语义色。通过填充、文字明度、边框与空间区分重要性，避免为每个组件增加新的装饰语言。

动效用于解释位置、选中与展开的变化：起步快、收敛柔和、无过冲；浮层进入比退出更舒缓。新组件首先寻找同类组件，沿用其尺寸、状态和运动方式。

## 2. 主题与颜色

`ThemeRoot` 建立主题作用域；应用引入 `@oncesaid/ui/components.css`。颜色从语义 token 读取，不在组件内固定亮色或暗色值。

| 角色 | 主题 token | 组件内部别名 |
| --- | --- | --- |
| 画布 | `--tile-bg` | `--paper` |
| 基础表面 | `--tile-surface` | `--surface-1` |
| 抬升表面 | `--tile-surface-raised` | `--surface-2` |
| 次级填充 | `--tile-surface-2` | `--tint` / `--surface-3` |
| 主文字 | `--tile-ink` | `--ink` |
| 次文字 | `--tile-ink-2` | `--muted` |
| 弱文字、占位 | `--tile-ink-3` | `--quiet` |
| 普通边框 | `--tile-border` | 直接引用 |
| 控件边框 | `--tile-control-border` | `--line` |
| 按钮细边框 | `--tile-button-border` | `--line-button` |
| 分隔线 | `--tile-rule` | `--line-faint` |
| 强调 / 悬停 / 浅填充 / 反色文字 | `--tile-accent` / `--tile-accent-hover` / `--tile-accent-tint` / `--tile-accent-ink` | `--accent` 等 |
| 选中填充 / 标记 | `--tile-selection-fill` / `--tile-selection-glyph` | `--selection-fill` / `--selection-glyph` |
| 危险 / 危险浅底 | `--tile-danger` / `--tile-danger-tint` | `--danger` / `--danger-tint` |
| 成功 / 警告 | `--tile-success` / `--tile-warning` | 直接引用 |
| 模态遮罩 | `--tile-overlay` | `--backdrop` |

别名由 `styles/tokens.css` 在组件作用域中提供。注意 `--surface-2` 是抬升表面，不是 `--tile-surface-2`。

默认 `white` 主题的部分明暗角色如下，帮助理解层级；实现时仍引用变量：

| 角色 | light | dark |
| --- | --- | --- |
| 画布 | `oklch(100% 0 0)` | `oklch(19% 0 0)` |
| 基础表面 | `oklch(100% 0 0)` | `oklch(21.5% 0 0)` |
| 抬升表面 | `oklch(100% 0 0)` | `oklch(24% 0 0)` |
| 次级填充 | `oklch(97.8% 0 0)` | `oklch(26% 0 0)` |
| 主文字 | `oklch(15% 0 0)` | `oklch(96% 0 0)` |
| 次文字 | `oklch(46% 0 0)` | `oklch(77% 0 0)` |
| 普通边框 | `oklch(93.5% 0 0)` | `oklch(29% 0 0)` |
| 强调色 | `oklch(33% 0 0)` | `oklch(80% 0 0)` |

公开 `ThemeTone` 当前为 `white | paper | ink | klein | apple | field | canvas | rednote | jike | xiaoyuzhou | cherry | board | native`。`white` 未指定 appearance 时跟随系统；`paper` 按现有实现使用，`klein`、`apple`、`field` 与 `canvas` 另有完整深色色板（`klein` 深色为深蓝纸面配提亮的克莱因蓝 `#5b7fff` 并以纸面色作其上文字；`field` 深色为常亮屏幕模式：机身深灰、小屏纯黑；`canvas` 深色为深橄榄炭底）。非默认色调拆为单独引入的 CSS 文件（`@oncesaid/ui/theme-<tone>.css`，写在 `components.css` 之后），默认包仅含 `white`；`canvas` 的圆角为 4/6/10/10px、无投影发丝环，表现层见 `theme-canvas.css`。`field` 另提供 `--tile-screen`、`--tile-signal`、`--tile-encoder-*` 屏幕/信号 token，圆角收紧为 8/10/12/12px、静态表面无投影；`apple` 的圆角为 row 12 / control 20 / popup 26 / surface 28px，浮层呈玻璃质感（见 `theme-apple.css`）。`xiaoyuzhou` 是浅蓝纸底（#F4F7FA）配纯白纸面与蓝黑墨的音频卡片风色调：圆角 16/20/24/24px、按钮胶囊、柔阴影无发丝环、页顶 260px 天光雾；纯播放蓝 #25AEE5 存于 `--tile-signal` 只作声波/进度图形，带字强调蓝加深为 #0773A8，深色为夜间收听（见 `theme-xiaoyuzhou.css`）。`cherry` 是暖纸笔记风色调：暖纸底（#FCFBF8）配石墨字 #444444 与发丝线 #E7E4DF、无阴影无渐变，圆角 6/8/10/10px；樱桃红 #DD4C4F 只作选中字形、页签 tick 与输入光标（存于 `--tile-selection-fill` / `--tile-cherry`），带字强调加深为 #C93A3E，另提供 `--tile-shelf`、`--tile-faint`、`--tile-sidebar*` 笔记色板 token，深色为暖炭底（见 `theme-cherry.css`）。`board` 是协作画布风色调：白画布配 16px 点阵（点 #D4D4D4、直径 1.2px）、白色画框靠浅浮影抬起，黑胶囊主按钮，圆角 6/8/16/16px；纯选框蓝 #0D99FF 只作选框与锚点图形（存于 `--tile-select`，配红测距线 `--tile-measure`），带字选中填充加深为 #0B76CC，弱字 #9A9A9A 只作框名等装饰元信息（见 `theme-board.css`）。`native` 是系统原生风色调：暖白画布 `#f6f6f4` 配页顶天光雾与暖glow、磨砂玻璃面板（圆角 Row 24 / Control 20 / Popup 26 / Surface 28px、唯一宽柔影），主色为发光色 `#f2c97a`（`--tile-accent`，只作氛围光与主按钮胶囊填充且配墨字、不作文字色，焦点环加深为 tint），软琥珀 `#b4791f` 存于 `--tile-signal` 只作选中/焦点/已走完进度等当前标记，系统字体数值 tabular；深色为近黑画布、glow `#f3cb84` 主填充配 tint `#e9b45c` 信号且无投影靠受光边分层（见 `theme-native.css`）。`field` 的弱文字 `#b2b2b2` 对比度约 2.1:1，只用于编号等装饰性元信息。

## 3. 字体与图标

| 用途 | token / 数值 | 使用方式 |
| --- | --- | --- |
| 小型元信息、快捷键 | `--text-xs`，12px | 辅助，不承载唯一的关键信息 |
| 控件、菜单、说明正文 | `--text-sm`，14px | 默认正文 400；按钮与标签通常 500 |
| 普通正文、小标题 | `--text-md`，16px | Popover 标题为 16px / 500 |
| 较强标题 | `--text-lg`，18px | Dialog 标题为 18px / 500 |
| 等宽内容 | `--mono` / `--tile-font-mono` | 代码、编号等 |
| 普通图标 | `--size-icon`，16px | 跟随文字色，禁止挤压 |

控件和浮层正文通常使用 `line-height: 1.4`，14px 对应 19.6px。基础主题容器为 14px / 1.5，组件作用域基础字号为 16px；新增组件应明确选择相应文字 token，避免意外继承。

使用 `--tile-font-sans` 的字体栈。white 当前优先 `--font-inter` / Inter Variable；其他主题有系统中文回退栈。声明字体不等于已加载字体文件，不在单个组件中引入新字体。菜单勾选、箭头和关闭符号存在 14px 等局部尺寸，参考同类部件。

## 4. 尺寸与间距

### 4.1 控件尺寸：大中小三档

控件高度统一三档（`theme.css` 定义 `--control-height-sm/-lg`，`tokens.css` 别名为 `--size-sm` / `--size` / `--size-lg`），按钮与输入类控件共用同一套：

| 档位 | 高度 token | 高度 | 横内距（按钮 / 输入） | 圆角 | 字号 | 图文间隙 | 适用场景 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| sm | `--size-sm` → `--control-height-sm` | 36px | 12px（`--space-3`）/ 12px | `--radius-row` 15px | 14px（`--control-text-size` / `--text-sm`） | `--space-2` 8px | 工具栏、列表操作、紧凑后台：搜索、筛选触发器、分段按钮、行内图标按钮一律 sm 并排同高 |
| md（默认） | `--size` → `--control-height` | 44px | 16px（`--space-4`）/ 12px | `--radius-control` 18px | 14px | 8px | 表单字段、默认按钮与选择器：同一表单内输入与选择器同高（md） |
| lg | `--size-lg` → `--control-height-lg` | 50px | 20px（`--space-5`）/ 12px | `--radius-control` 18px | 14px | 8px | 强调操作、空状态与大标题区的主要行动 |

规则：

- **同排同高**：一行内的输入、筛选与按钮必须取同一档（工具栏典型组合为搜索 sm 36px + 筛选触发器 sm 36px + 操作按钮 sm 36px）；表单区则输入、选择器与按钮同取 md。不要在同一排混排 36 与 44。
- **只有高度与横内距随档变化**，字号（14px）、行高（1.4）与图文间隙（8px）三档一致；输入横内距恒为 `--space-3` 12px，不随档放大（按钮横内距才按 12 / 16 / 20 分档）。
- **圆角只在 sm 降一档**：sm 用 `--radius-row`（15px），md / lg 用 `--radius-control`（18px）；图标按钮为正方形（边长 = 该档高度），纯图标不加横内距。
- 已支持 `size` 的控件：`ThemeButton`、`Input`、`Search`（`size="sm" | "md" | "lg"`，md 为默认且不输出 `data-size`）。Select / Combobox / DatePicker / Textarea 目前只有 md 一档（44px），在工具栏与 sm 输入并排时需要同高场景时，优先改用按钮触发的筛选等替代控件，不要用 transform 缩放冒充小号。
- 普通选项行 `--size-item` 36px 与 sm 高度一致，菜单/列表行沿用该值；Avatar（sm 28 / md 36 / lg 48 / xl 88）与 Switch（sm 30 / 默认 42 宽）是独立几何序列，不套用控件三档，但视觉上应能与所在行控件对齐（Avatar md 36 与 sm 行高一致）。

### 4.2 间距基准与刻度

间距以 4px 为计算单元，用倍数拓展为八级 token（`styles/tokens.css`）：

| token | `--space-1` | `--space-2` | `--space-3` | `--space-4` | `--space-5` | `--space-6` | `--space-8` | `--space-12` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| px | 4 | 8 | 12 | 16 | 20 | 24 | 32 | 48 |

布局代码只引用这八级（或由它们 `calc()` 组合），不要随手写一次性数值。刻度没有 28 / 36 / 40 一档：需要更大留白时用 `--space-8`（32px）或 `--space-12`（48px），不要临时写 36px。5px 菜单内距、10px 图文间距、11px 选项内距是已有的局部几何规则（同心圆角或光学对齐的需要），只沿用同类组件，不强行取整、也不扩展为全局档位；新增此类例外须在组件旁注释说明理由。

选间距分两条轴，先定轴再选档：

**按方向**（相邻元素的水平、垂直与组件内部留白）：

| 方向 | 紧凑 | 常用 | 宽松 | 典型取法 |
| --- | --- | --- | --- | --- |
| 水平（并排兄弟） | `--space-2` 8px | `--space-3` 12px | `--space-4` 16px | 多列、标签组用 8；图文与控件组用 12；工具栏分组用 16。区分层级优先用 24px（`--space-6`） |
| 垂直（上下兄弟） | `--space-1` 4px | `--space-2` 8px / `--space-4` 16px | `--space-6` 24px | 标题与说明用 4；字段与紧凑行用 8；Stack 组间距用 16；页面模块纵向用 24，大区段分隔用 32 / 48 |
| 组件内间距 | 横向 `--space-3` 12px | 纵向 `--space-2` 8px | 主体内距 `--space-6` 24px | 输入横内距 12；Popover 级浮层内容 16；Dialog / Panel 主体 24。按钮有自己的尺寸配套（见 4.3），不套用输入内距 |

**按场景层级**（页面 → 模块 → 浮窗 → 组件内，逐层收窄）：

| 层级 | 位置 | 取值 | 出处 |
| --- | --- | --- | --- |
| 页面 | 工作区外距 | `--space-3` 12px | `packages/filter-bar/src/styles.css` |
| 页面 | 主区内距（模块纵向通用间距） | `--space-6` 24px，窄屏 `--space-4` 16px | 同上；主区内容上限 1480px（`--app-content-max`），顶栏用同一基准对齐左缘 |
| 页面 | 侧边栏内距 | 纵 `--space-6` 24px / 横 `--space-4` 16px，宽 224px | 同上 |
| 模块 | Panel 体部、Stat 内距 | `--space-6` 24px | `demos/layout.css`（demo 本地布局组件） |
| 模块 | Panel 头部 / 底部内距 | 纵 `--space-4` 16px / 横 `--space-6` 24px，区内 gap 16px | 同上 |
| 模块 | Stack 组间距 | 8（sm）/ 16（默认）/ 24（lg）；Grid 列行距 16；Inline 并排 12 | 同上 |
| 浮窗 | Popover 内容内距 | `--space-4` 16px | `styles/popover.css` |
| 浮窗 | Dialog / Drawer 主体 | `--space-6` 24px（Drawer 窄屏局部用 `--space-5` 20px） | `styles/dialog.css`、`styles/drawer.css` |
| 浮窗 | 浮层与锚点距离 | 8px（Combobox / Autocomplete `sideOffset`）；Menu 内距 5px 为同心例外 | 组件实现 |
| 组件内 | 输入框横内距；按钮横内距 sm / md / lg；图标与文字间隙 | 12（`--space-3`）；12 / 16 / 20（`--space-3/4/5`）；`--space-2` 8px | `styles/base.css`、`theme.css` |
| 组件内 | 标题与说明行距；Badge 内距 | `--space-1` 4px；横 `--space-2` 8px | `demos/layout.css` |

一条常用嵌套链：主区内距 24 → Panel 体部内距 24、组间距 16 → 控件内距 12。每层只负责自己那一级，不越层借用。

### 4.3 间距的归属与对齐

- **同一方向只由一层负责**：边缘留白二选一，容器 `padding` 或子项 `margin`，不要父子同向叠加（Panel 体部已给 24px 时，首个子元素不再加 margin-top）。兄弟间距归 Stack 的 `gap` 或控件组 `gap`，容器 `padding` 只管边缘。
- **横向对齐**：行内控件居中对齐（按钮、输入、图标行）；分组靠左或靠右；需要两端拉开时用 `space-between`（Panel 头部、页头）。同一页面的标题、工具栏与内容共用同一条左缘基准（页面内距或内容上限），不要各自起算。
- **纵向对齐**：多行文本与控件以首行基线附近对齐（控件行居中）；卡片内纵向堆叠用组间距表达层级，不要用不一致的单边 margin 拼凑。
- **分隔服从间距**：普通分组优先用间距表达，`--line-faint` 分隔线只在 Panel 头/脚、表头等已有结构边界出现，分隔线两侧留白按组间距（16px）或头脚内距（纵 16 / 横 24）执行，不额外加一层未知留白。
- **浮层锚点距**与内容内距是两回事：前者是浮层外壁到触发器的距离（8px），后者是浮层内部的边距（Popover 16px、Menu 5px 同心例外），不要混算。
- 宽度服从容器与内容。源码中的 320px 表单或 demo 宽度不是所有新增组件的强制宽度。窄屏需允许换行、截断或滚动，并明确选择其中一种行为。

### 4.4 响应式尺寸点

断点只在结构变化时设置（降列、外壳收起、浮层单列、表格折叠）；同一断点内的数值变化只取既有 token，不同为每个断点发明新值。当前实现的主尺寸点如下（px 指视口宽；内容上限为连续约束，不是媒体查询）：

| 尺寸点 | 结构变化 | 数值变化 | 出处 |
| --- | --- | --- | --- |
| 1480（内容上限，连续） | 主区内容列止于 1480px 居中；顶栏左内距同步增加同一偏移保持对齐 | 主区内距恒 24px；顶栏内距 = `max(24px, (100% − 1480px)/2 + 24px)` | `packages/filter-bar/src/styles.css`（`--app-content-max`） |
| ≤1050 | 栅格 4 列 → 2 列、3 列 → 2 列 | 列行间距不变（`--space-4` 16px） | `demos/layout.css`（Grid/Stat 所在布局层） |
| ≤760 | 侧边栏隐藏，改为汉堡触发的移动导航抽屉；工作区外距与圆角清零贴边 | 抽屉宽 `min(280px, calc(100vw − 24px))`、内距 `--space-5` 20px；主区横内距 24 → `--space-4` 16px；Panel/Stat 内距 24 → 16px；栅格 → 1 列，Stat 数值字号降为 `--text-xl` | `packages/filter-bar/src/styles.css`、`demos/layout.css` |
| ≤640 | Drawer 侧边近全宽；Calendar/DatePicker 双月改单月纵向堆叠 | Drawer 宽 `calc(100vw − 12px)`、边缘圆角降为 `--radius-control`（18px），头/体/脚内距 24 → `--space-5` 20px；双月纵向 gap `--space-4` 16px | `styles/drawer.css`、`styles/calendar.css`、`styles/date-picker.css` |
| ≤620 | 表格折叠：取消横向滚动容器，行单元格上下堆叠、操作独立成行；表头变为可横滑排序条（全选格固定） | 排序条内距纵 `--space-1`、横 `--space-2`；全选格宽 52px（组件内几何） | `styles/sortable-data-table.css`（含 demo 本地 td 规则） |

组件级微调点（不改布局结构，只收紧局部间距，仍取刻度或既成局部几何）：≤520 Accordion 触发行最小高度 68px 且字号升为 `--text-md`（小屏触控目标反而要更大）；≤480 Toast 区域贴边居中换行、Command 行内距收紧；≤420 Timeline 项尾内距 `--space-2`；≤380 SegmentedControl 项横内距 10px；≤360 OTP 组间隙 6px 而槽高仍保持 44px。

连续自适应（无断点、随视口连续变化）同样属于尺寸规范：

- 浮层视口约束：Popover/Menu 内容最大高度为可用视口高并可翻侧（如 Select 的 `--available-height`）；宽浮层用 `min(560px, calc(100vw − 32px))` 一类上限式宽度（通知弹层），Drawer 侧边用 `calc(100vw − 12px)` 下限式宽度。
- 工具栏搜索框 `flex: 0 1 264px` 可缩，筛选与按钮靠 Inline 换行而不是压缩控件本身（控件高度仍三档不变）。
- 桌面表格的横向滚动发生在单元格容器内（≤620 才折叠），页面本身不横向滚动；侧栏折叠轨道宽 72px 为手动切换状态，不由视口宽度自动触发。

## 5. 圆角：四级基础值与同心递减

| 层级 | token | 默认值 | 常见用途 |
| --- | --- | --- | --- |
| Row | `--radius-row` | 0.9375rem / 15px | 小行、Tabs、局部底板 |
| Control | `--radius-control` | 1.125rem / 18px | 按钮、输入框、Tooltip |
| Popup | `--radius-popup` | 1.625rem / 26px | Menu、Combobox、Popover、Toast；Select 内容用 `calc(--radius-control + 2px)` = 20px |
| Surface | `--radius-surface` | 2.125rem / 34px | ThemeRoot、Dialog、大容器 |

嵌套部件优先保持同心：`内圆角 = max(0px, 外圆角 − 两边缘之间的距离)`。距离包含实际内距、边框等几何因素，应按部件结构确定。

Menu 外圆角 26px，边框 1px、内距 5px，选项圆角为 20px；这是现有实现的具体例子。Select 选项为 14px、Combobox 选项为 21px，不能因为都有选项就统一改成 Row 的 15px。共享移动高亮也可能有独立圆角。

圆形标记使用 50%，胶囊或轨道使用 999px。Drawer 等贴边容器沿用边缘专用圆角，不能机械使用四级值。

## 6. 边框、阴影与层级

输入框以 1px 实边框表达边界；按钮使用更轻的细边框与静态轻阴影；分隔线使用 `--line-faint`。不要通过增加边框粗细表达焦点或选中，以免布局抖动。

| 层级 | 可复用变量 | 适用场景 |
| --- | --- | --- |
| 静态控件 | `--shadow-drop` / `--shadow-1` | 按钮、小卡片 |
| 抬升表面 | `--shadow-2` | 可操作卡片等 |
| 浮层 | `--tile-shadow-floating`，回退 `--shadow-float` | 菜单、Popover、Dialog |

主题角色阴影与通用别名并非处处等价。新增浮层参考现有写法 `var(--tile-shadow-floating, var(--shadow-float))`，保留明暗适配；不要另外复制一组阴影数值。已有阴影可能包含细描边，组合前检查是否与实边框重复。

## 7. 状态规则

| 状态 | 沿用规则 |
| --- | --- |
| Default | 主文字清晰，边框与表面区分职责 |
| Hover | 轻填充或加深边框；限定 `(hover: hover) and (pointer: fine)` |
| Active | 普通按钮按测量宽度缩放；浮层锚点保持几何稳定 |
| Focus-visible | 普通交互元素使用 2px outline、2px offset；输入框采用边框变色，见下文 |
| Open | 触发器通过填充和边框反馈，避免锚点移动 |
| Highlighted | 表示键盘或指针当前指向，和已选值分开处理 |
| Selected / Checked | 使用选中填充与标记角色，保留文字可读性 |
| Invalid | 危险色边框及错误文字；与焦点、禁用组合检查 |
| Readonly | 保留可读性，沿用同类字段规则，不等同 disabled |
| Disabled | 禁止激活，减弱文字或透明度；没有一个适用所有组件的统一 opacity |
| Pending | 使用加载反馈并阻止重复操作，保持控件尺寸稳定 |

当前 Input、Textarea、PasswordInput、NumberInput 等在 focus/focus-within 时使用主文字色边框，去除 outline 与阴影；错误时保留危险色。不要给这些字段再叠加通用焦点光晕，也不要把去除 outline 推广到全部组件。

状态通过真实 ARIA、原生属性与 SDK data 属性匹配，优先沿用已有选择器。hover、active 必须排除禁用及相应的 pending 状态。选中与高亮同时出现时也应能分辨。

## 8. 动效

| token | 默认值 | 主要用途 |
| --- | --- | --- |
| `--duration-instant` | 120ms | 短反馈 |
| `--duration-fast` | 160ms | 颜色、边框、透明度 |
| `--duration` / `--duration-standard` | 240ms | 常规变化 |
| `--duration-slow` | 480ms | 较长过渡 |
| `--duration-spring` | 580ms | 无过冲弹簧收敛 |

`--ease-standard` 为 `cubic-bezier(0.22, 1, 0.36, 1)`；进入和退出另有 `--ease-enter`、`--ease-exit`；`--ease-spring` 是共享的 `linear()` 临界阻尼近似曲线。组件也有专用时长，不能把所有动画都设成 580ms。

- 浮层：沿实际出现方向轻微位移和缩放，透明度较快完成；退出更短，退出期间不接收操作。
- 指示器：初次布局直接到位，后续切换滑动；尺寸变化、滚动与 RTL 时重新校准位置。
- 高度与文字切换：沿用已有展示层工具，连续反向时不跳回起点；退出文字不得重复读屏。
- 减少动态效果：取消位移、缩放及装饰性运动；部分浮层保留约 120ms 淡入淡出。逐组件检查，不假定共享 token 已覆盖全部动画。

CSS 曲线近似与部分展示层弹簧并存。精确速度连续性、拖拽轨迹和所有组件的尺寸形变尚未统一验收，见 `arc-alignment.md`。

## 9. 新组件从哪里沿用

| 新组件类型 | 优先参考 | 重点复用 |
| --- | --- | --- |
| 输入、复合字段 | Input、Search、PasswordInput、NumberInput | 高度、内距、边框焦点、说明与错误 |
| 选择、搜索结果 | Select、Combobox、Listbox | 触发器、选项、勾选留白、滚动与空态 |
| 操作菜单 | Menu、TriggerMenu | 26px 外框、选项几何、移动高亮 |
| 内容浮层 | Popover、HoverCard | 抬升表面、16px 内距、方向与视口约束 |
| 模态与侧面板 | Dialog、Drawer、BottomSheet | 遮罩、边缘圆角、关闭、进退场 |
| 单选切换、视图导航 | Tabs、SegmentedControl、Toggle | 共享指示器、首帧定位、长标签 |
| 数据状态 | Progress、Meter、Toast | 语义色、数值变化、文字更新 |
| 内容与布局 | Panel（demo 本地）、Stack（demo 本地）、Inline（demo/filter-bar 本地）、Tree | 空间层级、内容密度、嵌套边界 |

样式写入 `packages/ui/src/styles/<component>.css`，通过组件部件的 `data-slot` 定位，在 `[data-theme-components]` 作用域下生效。参考现有 `@scope ([data-example], [data-theme-components])`；不要只在 demo 作用域中完成样式。检查 `components.css` 是否导入了新样式。

## 10. 完成前的视觉验收

- [ ] 先列出参考组件、使用的 token、尺寸、状态和特有几何；特殊值说明原因。
- [ ] white 明暗主题及公开的其他色调下，文字、选择标记、边框和浮层均可辨认。
- [ ] 检查默认、悬停、按压、键盘焦点、选中、打开、错误、只读、禁用、加载及其适用组合。
- [ ] 检查窄屏、长中文、长英文、空值、多位数字、根字号放大与 RTL。
- [ ] 检查快速连续切换、退出中重开、滚动边缘、浮层翻侧，以及减少动态效果。
- [ ] 焦点与键盘行为沿用 ui-sdk；退场内容不再可操作，也不会重复读屏。
- [ ] 应用从包入口与 `components.css` 引入时，表现与 demo 一致。
- [ ] 运行受影响的主题或浏览器检查，以退出码判定结果；记录未覆盖项。

## 11. 当前差异与规范维护

本次只整理规范，没有调整现有组件外观，也没有新增浏览器验收结论。

新增组件以当前公开的 `ThemeTone` 类型与 `theme.css` 为准。部分说明还使用 npm，仓库当前 packageManager 为 pnpm 11.28.11。

四级圆角是选型基础，不能代替每个部件的几何规则；基础字号、主题阴影和禁用表现也存在分层与局部覆盖。改动时沿 CSS 导入顺序确认最终覆盖，必要时读取浏览器计算值。

`arc-alignment.md` 是逐项对齐和待验收记录，不是已完成证明。共享 token 已落地，也不代表所有组件的动画、字体、拖拽和视觉状态都已统一。

维护入口：

- `packages/ui/src/theme.css`：主题角色色、控件高度、字体、按钮基础样式。
- `packages/ui/src/styles/tokens.css`：组件别名、间距、圆角、字号、阴影与 CSS 动效。
- `packages/ui/src/styles/*.css`：各组件具体规则；后加载的规则可能覆盖基础样式。
- `demos/design-tokens.tsx`、`radius-spec.tsx`、`state-spec.tsx`、`motion-spec.tsx`：交互式规范预览。
- `tests/fixtures/arc-popup-metrics.json`：选择器与浮层排版参考值。
- `tests/theme.test.mjs` 与各 `*-browser-check.mjs`：自动检查入口。

后续若新增通用规则，应先判断能否复用现有 token；确实成为跨组件共性后，再同步更新 token、本文和相应检查。
