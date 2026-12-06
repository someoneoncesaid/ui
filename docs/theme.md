# 主题系统

`oncesaid-ui` 的全部组件共享一套以 `--tile-*` 为源的语义 token。下面的面板直接读取当前主题的计算值：切换色调与外观时，色板与状态会同步更新；字号、间距、圆角、阴影与动效展示真实 token 值。点击任意色板即可复制对应的 CSS 变量。

## 设计 Token

<code src="../demos/design-tokens.tsx"></code>

## 作用域

`ThemeCard` 与 `ThemeRoot` 通过 `tone` 和 `appearance` 建立主题作用域，作用域内的所有组件共享同一套 token，并映射到 ui-sdk 的 `--ui-*` 变量。

```text
import { ThemeCard, ThemeButton } from "oncesaid-ui"
import "oncesaid-ui/components.css"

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

## 状态约定

- 输入框使用 1px 描边，并通过边框颜色反馈悬停、焦点与错误；焦点环为 3px 的强调色混合。
- 按钮按压按实际宽度缩放：图标等窄按钮为 96%，普通按钮为 97%，超过 220px 的按钮为 98.5%；锚定浮层的触发器保持位置稳定。
- Checkbox 覆盖选中、混合、只读与禁用状态；Switch 的选中轨道与滑块使用独立的角色色，并支持 RTL。
- 键盘可操作部件保留 `:focus-visible` 提示；减少动态效果时取消位移与缩放，保留必要的淡入淡出。

## 动效补充

组件可拥有独立时序。Dialog 从向下 8px、96% 大小进入，退出到向下 4px、98% 大小，退出时停止拦截指针。CSS 与 Web Animations 的缓动共享同一组曲线；按钮标签与 Tabs 高度在状态切换时保持连续过渡。

## 验证

- `npm test` 检查主题 API、尺寸 token 与保留色调的对比度。
- `npm run test:palette` 在浏览器中验证默认明暗主题角色色。
- `npm run test:popups` 对照参考测量字号、字重、行高、内边距和间距，并检查根字号缩放。
- `npm run test:controls` 检查基础控件尺寸、按压、键盘、RTL、暗色与减少动态效果。
- `npm run test:dialog` 检查 Dialog/Drawer 尺寸、焦点、关闭、重开与窄屏。
- `npm run test:calendar` 检查 Calendar 圆盘、翻月、Today 与减少动态效果。

浏览器检查连接已运行的文档站，地址可通过 `THEME_TEST_URL` 指定。
