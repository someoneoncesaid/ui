# Graphite / Cobalt 主题系统

Graphite / Cobalt 是一套为专业产品界面设计的 ui-sdk 主题。石墨灰建立信息层级，钴蓝标识操作与状态；形状、间距、焦点和动效使用同一套规则。

## 设计原则

1. **层级先于装饰**：背景、surface、文字和边框各自承担明确职责。
2. **操作色保持克制**：钴蓝用于主要操作和开关等状态控件。
3. **状态必须可辨认**：列表选中与高亮使用背景、文字和勾选标记，不改变边框颜色。
4. **动效短而轻**：只反馈 hover、press、focus 与显式状态切换。
5. **明暗主题同构**：两种外观使用相同的语义 token 和组件结构。

## 颜色 token

| Token | 用途 | 默认值 |
| --- | --- | --- |
| `--tile-bg` | 主题画布 | `#f5f7fa` |
| `--tile-surface` | 卡片、输入框、弹层 | `#ffffff` |
| `--tile-surface-2` | hover、禁用与次级填充 | `#eef2f7` |
| `--tile-ink` | 主要文字 | `#111827` |
| `--tile-ink-2` | 次要文字 | `#4b5563` |
| `--tile-ink-3` | 辅助文字 | `#6b7280` |
| `--tile-border` | 卡片与容器边框 | `#d5dae3` |
| `--tile-control-border` | 输入类控件边框（3:1） | `#7f8a9c` |
| `--tile-button-border` | 按钮描边（1px 轻边） | `control-border` 55% + `surface` |
| `--tile-border-strong` | hover 边框 | `#667085` |
| `--tile-rule` | 分隔线与轻边框 | `#e5e9ef` |
| `--tile-accent` | 主操作与状态 | `#2563eb` |
| `--tile-accent-hover` | 主操作 hover | `#1d4ed8` |
| `--tile-accent-tint` | 选中与焦点填充 | `#e8effd` |
| `--tile-accent-ink` | 强调色上的文字 | `#ffffff` |
| `--tile-danger` | 错误与危险操作 | `#b42318` |
| `--tile-overlay` | 模态遮罩 | `rgb(15 23 42 / 32%)` |

这些 token 同时映射到 ui-sdk 的 `--ui-*` token。引入 `@ui-sdk/core/web.css` 后，放在 `ThemeCard` 内的 ui-sdk 组件可以直接使用主题配色。

## 色调

| Tone | 背景 | 强调色 | 明暗 | 适用场景 |
| --- | --- | --- | --- | --- |
| `white` | `#f5f7fa` | `#2563eb` | 浅色 | 默认产品界面 |
| `paper` | `#f4f1eb` | `#1d4ed8` | 浅色 | 文档、内容与工作台 |
| `ink` | `#0b1120` | `#60a5fa` | 深色 | 暗色工作台与开发者工具 |
| `blueprint` | `#0a254f` | `#7dd3fc` | 深色 | 技术系统与工程界面 |
| `signal` | `#fff1eb` | `#c2410c` | 浅色 | 提醒、强调与关键转化 |
| `sage` | `#eef4ef` | `#256d4b` | 浅色 | 完成、稳健与积极状态 |
| `sky` | `#eef6ff` | `#0369a1` | 浅色 | 信息、协作与轻量场景 |
| `butter` | `#fffbeb` | `#92400e` | 浅色 | 温暖内容与重点提示 |

`white` 默认跟随系统的浅色/深色偏好。传入 `appearance="light"` 或 `appearance="dark"` 可以固定外观；其他色调默认使用自身定义的明暗方案。

## 尺寸与形状

| Token | 值 | 用途 |
| --- | --- | --- |
| `--control-height-sm` | `32px` | 紧凑按钮与工具条 |
| `--control-height` | `40px` | 默认控件 |
| `--control-height-lg` | `48px` | 页面主操作 |
| `--control-text-size` | `14px` | 控件文字 |
| `--radius-row` | `6px` | 菜单行与紧凑选项 |
| `--radius-control` | `8px` | 按钮、输入框与选择器 |
| `--radius-surface` | `12px` | 卡片与内容容器 |
| `--radius-popup` | `12px` | 弹层、对话框与抽屉 |
| `--size-item` | `36px` | 列表与菜单项 |
| `--size-icon` | `16px` | 默认图标 |

间距基于 4px：`4 / 8 / 12 / 16 / 24 / 32`。控件高度、图标尺寸和列表行高都落在这一网格上。

## 边框规范

所有控件描边固定为 1px；输入与选择类控件点击时保持边框颜色、粗细不变。

- 按钮与切换类：使用 `--tile-button-border`，靠填充与阴影建立边界，保持轻描边。
- 输入框、选择器与字段触发器：与按钮共用轻描边，点击和输入不改变边框颜色或粗细。
- 列表选中与打开：以浅色背景和勾选标记反馈，不增加彩色描边。
- 焦点：输入类控件不叠加光环；按钮及其他键盘可操作部件保留独立焦点提示。
- 拖拽目标等大面积状态：1px 描边配合底色变化，不使用 2px 以上描边。

## 排版

- 界面字体：Inter、SF Pro Text、系统中文字体。
- 等宽字体：SF Mono、JetBrains Mono、Menlo。
- 字号：`12 / 13 / 14 / 16px`。
- 默认行高：`22px`。
- 主要操作和菜单分组使用 `500` 字重，字段标签保持清晰的层级。

## 状态规则

| 状态 | 规则 |
| --- | --- |
| Hover | 仅在精确指针设备生效：surface-2 填充；按钮与弹层触发器不位移，输入边框保持稳定 |
| Active | 按下 100ms 内回应，松开由弹簧回位；按钮按尺寸缩放到 98% / 98% / 98.5%，锚定弹层的触发器只改变颜色 |
| Focus visible | 按钮等可操作部件保留键盘焦点提示；输入类控件点击和输入时不加光环、不改变边框 |
| Selected | 列表使用中性浅色填充与勾选标记；Tabs 和分段选择器使用浅色浮动选块，无彩色描边 |
| Invalid | danger 边框与 danger-tint 错误区域 |
| Disabled | 低对比填充、无阴影、不可点击 |
| Pending | 保留焦点，显示 progress cursor |

## 动效

| Token | 值 | 用途 |
| --- | --- | --- |
| `--duration-instant` | `100ms` | 按下、图标悬停反馈 |
| `--duration-fast` | `120ms` | 颜色、边框与轻量状态切换 |
| `--duration` | `160ms` | 默认过渡与位移 |
| `--duration-slow` | `240ms` | 标签页与分段控件指示器 |
| `--duration-spring` | `320ms` | 按压回弹、弹层、开关滑块 |
| `--ease-standard` | `cubic-bezier(0.22, 1, 0.36, 1)` | 默认曲线 |
| `--ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | 进入 |
| `--ease-exit` | `cubic-bezier(0.7, 0, 0.84, 0)` | 离开，比进入更快 |
| `--ease-spring` | `linear(…)` | 临界阻尼弹簧，快速起步、平滑收敛、不回弹 |

弹层从触发器边缘生长：进入时向触发器方向偏移 4px 并缩放到 97%，离开时用更短的时长收回。开关滑块沿轨道滑行并带有按压拉伸，勾选与单选标记以弹簧缩放出现。`prefers-reduced-motion: reduce` 会把所有时长归零并关闭位移与缩放。

## 组件 API

```tsx | pure
<ThemeCard tone="white" appearance="dark">
  <ThemeButton variant="primary" size="md">保存更改</ThemeButton>
  <ThemeButton variant="secondary">预览</ThemeButton>
  <ThemeButton variant="ghost">取消</ThemeButton>
  <ThemeButton variant="danger">删除项目</ThemeButton>
</ThemeCard>
```

- `ThemeCard` 支持所有原生 `article` 属性。
- `ThemeButton` 支持所有 ui-sdk Button 属性，包括 pending、disabled、render 与事件回调。
- `variant` 默认 `primary`，`size` 默认 `md`。

## 可访问性

- 正文与主要控件文字以 4.5:1 对比度为基线。
- 控件以轻描边、填充和阴影建立边界；仅靠边框识别的控件仍需逐项核验对比度。
- 键盘焦点与鼠标点击分开处理；列表选中不依赖描边。
- 选中状态不能只依赖浅色 tint。
- 所有图标按钮保留可访问名称。
- 弹层与对话框继续使用 ui-sdk 的焦点管理、Escape 关闭与焦点返回行为。
