# 主题系统

`@oncesaid/ui` 的全部组件共享一套以 `--tile-*` 为源的语义 token。下面的面板直接读取当前主题的计算值：切换色调与外观时，色板与状态会同步更新；字号、间距、圆角、阴影与动效展示真实 token 值。点击任意色板即可复制对应的 CSS 变量。圆角、状态与动效章节同样以可操作的可视化面板呈现。

## 设计 Token

<code src="../demos/design-tokens.tsx"></code>

## 作用域

`ThemeCard` 与 `ThemeRoot` 通过 `tone` 和 `appearance` 建立主题作用域，作用域内的所有组件共享同一套 token，并映射到 ui-sdk 的 `--ui-*` 变量。

```text
import { ThemeCard, ThemeButton } from "@oncesaid/ui"
import "@oncesaid/ui/components.css"

export function Example() {
  return (
    <ThemeCard tone="white" appearance="dark">
      <ThemeButton>保存更改</ThemeButton>
    </ThemeCard>
  )
}
```

`white` 是默认色调：未显式传入 `appearance` 时跟随系统明暗偏好，传入 `light` 或 `dark` 可以固定外观。`paper`、`ink`、`blueprint`、`signal`、`sage`、`sky`、`butter` 保留各自原有的配色，其中 `ink` 与 `blueprint` 使用深色表面。自定义控件可以读取最近一层主题的 `--tile-bg`、`--tile-surface`、`--tile-ink`、`--tile-border`、`--tile-accent`、`--tile-accent-tint` 与 `--tile-accent-ink`。

## 与 ui-sdk 的映射

| 主题 token              | ui-sdk token       | 用途     |
| ----------------------- | ------------------ | -------- |
| `--tile-bg`             | `--ui-background`  | 画布     |
| `--tile-ink`            | `--ui-foreground`  | 主要文字 |
| `--tile-surface-2`      | `--ui-muted`       | 次级填充 |
| `--tile-control-border` | `--ui-input`       | 输入描边 |
| `--tile-accent`         | `--ui-primary`     | 主要操作 |
| `--tile-danger`         | `--ui-destructive` | 危险操作 |
| `--tile-overlay`        | `--ui-overlay`     | 遮罩     |

`--ui-radius`、`--ui-spacing` 与 `--ui-font-size` 继续沿用控件尺寸：18px 圆角、4px 间距基准和 14px 控件字号。

## 样式与圆角规范

组件库使用「**四级基础圆角 + 同心嵌套递减**」规则。下面的面板把圆角标尺、嵌套公式与常见场景放在一起：切换外框与内边距，即可看到内层圆角的实时计算结果；卡片、浮层、工具栏与抽屉会同步展示真实弧度。

<code src="../demos/radius-spec.tsx"></code>

## 状态约定

输入框以 1px 描边反馈悬停、焦点与错误；按钮按压按实际宽度缩放，松手由弹簧回弹；选择控件覆盖选中、混合、只读、禁用与 RTL。按住按钮或按 Tab 键即可体验。

<code src="../demos/state-spec.tsx"></code>

## 动效规律

组件库以「**无过冲临界阻尼弹簧**」为主基调：浮层慢进快退、可中断；指示器首帧瞬移、切换滑行；列表以 35ms 步长交错入场。下面的面板可以重播时序、对比曲线，并直接操作浮层、滑行指示器与交错演示。

<code src="../demos/motion-spec.tsx"></code>

## 验证

- `npm test` 检查主题 API、尺寸 token 与保留色调的对比度。
- `npm run test:palette` 在浏览器中验证默认明暗主题角色色。
- `npm run test:popups` 对照参考测量字号、字重、行高、内边距和间距，并检查根字号缩放。
- `npm run test:controls` 检查基础控件尺寸、按压、键盘、RTL、暗色与减少动态效果。
- `npm run test:dialog` 检查 Dialog/Drawer 尺寸、焦点、关闭、重开与窄屏。
- `npm run test:calendar` 检查 Calendar 圆盘、翻月、Today 与减少动态效果。

浏览器检查连接已运行的文档站，地址可通过 `THEME_TEST_URL` 指定。
