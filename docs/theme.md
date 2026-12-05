# 主题系统

默认 `white` 主题按 Arc Library 的 `registry/foundation.css` 映射角色色，`ThemeCard` 与 `ThemeRoot` 限定主题作用域。组件细节与动效仍在逐项对齐；共享 token 相同不代表每个组件都已完成验收。

## 默认角色色

| Token                     | 用途         | 亮色               | 暗色               |
| ------------------------- | ------------ | ------------------ | ------------------ |
| `--tile-bg`               | 画布         | `oklch(100% 0 0)`  | `oklch(19% 0 0)`   |
| `--tile-surface`          | 基础表面     | `oklch(100% 0 0)`  | `oklch(21.5% 0 0)` |
| `--tile-surface-raised`   | 抬升表面     | `oklch(100% 0 0)`  | `oklch(24% 0 0)`   |
| `--tile-surface-2`        | 次级填充     | `oklch(97.8% 0 0)` | `oklch(26% 0 0)`   |
| `--tile-ink`              | 主要文字     | `oklch(15% 0 0)`   | `oklch(96% 0 0)`   |
| `--tile-ink-2`            | 次要文字     | `oklch(46% 0 0)`   | `oklch(77% 0 0)`   |
| `--tile-ink-3`            | 辅助文字     | `oklch(59% 0 0)`   | `oklch(64% 0 0)`   |
| `--tile-border`           | 容器边框     | `oklch(93.5% 0 0)` | `oklch(29% 0 0)`   |
| `--tile-control-border`   | 输入描边     | `oklch(82% 0 0)`   | `oklch(40% 0 0)`   |
| `--tile-rule`             | 分隔线       | `oklch(96.5% 0 0)` | `oklch(25% 0 0)`   |
| `--tile-accent`           | 强调色       | `oklch(33% 0 0)`   | `oklch(80% 0 0)`   |
| `--tile-accent-hover`     | 强调色加深   | `oklch(24% 0 0)`   | `oklch(91% 0 0)`   |
| `--tile-selection-fill`   | 选择控件填充 | `oklch(23% 0 0)`   | `oklch(93% 0 0)`   |
| `--tile-selection-glyph`  | 勾选符号     | 白色               | `oklch(19% 0 0)`   |
| `--tile-control-track`    | 开关轨道     | `oklch(89.5% 0 0)` | `oklch(33% 0 0)`   |
| `--tile-control-thumb-on` | 选中滑块     | 白色               | `oklch(19% 0 0)`   |

主要按钮以前景色填充。危险、成功和警告分别映射 Arc 的 rose、green 和 amber 角色。相关 token 同时映射到 ui-sdk 的 `--ui-*`。

## 色调与外观

`white` 默认跟随系统明暗偏好，`appearance="light"` 或 `appearance="dark"` 可以固定外观。`paper`、`ink`、`blueprint`、`signal`、`sage`、`sky`、`butter` 保留原有配色，不能将这些色调视为 Arc 中性默认主题。

## 尺寸

| Token                 | 值     |
| --------------------- | ------ |
| `--control-height-sm` | `36px` |
| `--control-height`    | `44px` |
| `--control-height-lg` | `50px` |
| `--control-text-size` | `14px` |
| `--radius-control`    | `18px` |
| `--radius-popup`      | `26px` |
| `--radius-surface`    | `34px` |
| `--radius-row`        | `15px` |

复选框点击区域为 44×44px，内部方框为 18×18px。开关轨道为 42×24px，滑块为 18px。Dialog 关闭按钮为 32px；Drawer 桌面侧边圆角为 22px，窄屏为 18px。

按当前约定保留现有字体，不引入字体文件。基础字号使用 0.75/0.875/1/1.125rem，在 16px 根字号下为 12/14/16/18px；字号、字重、行高和间距按组件核对。

## 状态与边框

- 输入框以 1px 描边和边框颜色变化反馈悬停、焦点及错误。
- 按钮按实际宽度缩放：图标等窄按钮为 96%，普通按钮为 97%，超过 220px 的按钮为 98.5%。浮层锚点保持位置稳定。
- Checkbox 保留混合、只读和禁用状态；日期不可选时置灰显示。
- Switch 的暗色选中轨道配深色滑块，支持 RTL。
- 键盘可操作部件保留焦点提示。输入框通过边框反馈焦点。

## 动效

| Token                | 值      |
| -------------------- | ------- |
| `--duration-instant` | `120ms` |
| `--duration-fast`    | `160ms` |
| `--duration`         | `240ms` |
| `--duration-slow`    | `480ms` |
| `--duration-spring`  | `580ms` |

组件可有独立时序。Dialog 从向下 8px、96% 大小进入，退出到向下 4px、98% 大小，退出时停止拦截指针。减少动态效果时取消位移和缩放，并保留短淡入淡出。

当前 CSS 与 Web Animations 的缓动实现还需与 Arc 的 Motion 弹簧逐项核对精确轨迹、速度连续性和中途转向。按钮标签变形、Tabs 高度形变等行为也仍在对齐。

## 验证

- `npm test` 检查主题 API、尺寸 token 与保留色调的对比度。
- `npm run test:palette` 在浏览器中对照 Arc 源码快照验证默认明暗主题角色色。
- `npm run test:popups` 对照参考测量字号、字重、行高、内边距和间距，并检查根字号缩放。
- `npm run test:controls` 检查基础控件尺寸、按压、键盘、RTL、暗色与减少动态效果。
- `npm run test:dialog` 检查 Dialog/Drawer 尺寸、焦点、关闭、重开与窄屏。
- `npm run test:calendar` 检查 Calendar 圆盘、翻月、Today 与减少动态效果。

浏览器检查连接已运行的文档站，地址可通过 `THEME_TEST_URL` 指定。测试通过只能证明各脚本覆盖的范围，完整对齐进度见仓库中的 `arc-alignment.md`。
