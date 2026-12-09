---
group:
  title: 基础组件
  order: 1
order: 1.5
---

# Button Group

共享一个外框，内部使用短分隔线，悬停时显示内缩高亮。同组按钮均为主要变体时，共用主色填充。使用 `aria-label` 为按钮组命名，组内按钮通过 Tab 依次聚焦。`orientation` 默认为 `horizontal`，可设为 `vertical`。

从 `@oncesaid/ui` 导入 `ButtonGroup` 和 `ThemeButton`。同一组内使用一致的按钮尺寸。需要方向键导航的工具条使用 Toolbar，需要选中状态的切换使用 Toggle 或 Segmented Control。

<code src="../../demos/button-group/index.tsx"></code>
