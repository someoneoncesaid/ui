# Vercel UI Theme

基于 ui-sdk React 的主题组件，正在按 Arc Library 对齐样式与动效。需要 React 19。

- `npm ci` 安装锁定的依赖。
- `npm run dev` 启动 dumi 文档站，首页可切换色调、明暗外观并体验核心组件。
- `npm test` 运行主题 API、设计 token 与对比度检查。
- `npm run test:browser` 在本地文档站上检查四种视口、交互与截图；默认访问 `http://127.0.0.1:4173/`，可用 `THEME_TEST_URL` 覆盖。
- `npm run test:popups` 对照 Arc 检查选择器、菜单等组件的字号、字重、行高、内边距与间距。
- `npm run test:palette` 对照 Arc 源码快照验证默认明暗主题角色色。
- `npm run test:dialog` 验证 Dialog/Drawer 尺寸、关闭、焦点和手机布局。
- `npm run build` 生成组件模块、CSS 和 TypeScript 声明到 dist。
- `npm run docs:build` 生成静态文档站到 docs-dist。

## 使用

```tsx
import { ThemeCard, ThemeButton } from "vercel-ui-theme"
import "vercel-ui-theme/components.css"

export function Example() {
  return (
    <ThemeCard tone="white" appearance="dark">
      <ThemeButton variant="primary">保存更改</ThemeButton>
      <ThemeButton variant="ghost">取消</ThemeButton>
    </ThemeCard>
  )
}
```

`ThemeCard` 是主题作用域，提供 `--tile-*` 与 ui-sdk 的 `--ui-*` token。支持 white、paper、ink、blueprint、signal、sage、sky、butter 八种色调，以及 light / dark 外观。

`ThemeButton` 支持 primary、secondary、ghost、danger 四种变体和 sm、md、lg 三档尺寸，其他属性透传给 ui-sdk Button。

## 设计系统

- 色彩：默认 white 主题使用 Arc 中性灰阶、状态色与明暗角色色，其余七种色调保留。
- 形状：控件 18px、弹层 26px、内容容器 34px；具体组件使用自己的边缘圆角。
- 边框：输入框使用 1px 描边，以颜色变化反馈悬停和焦点。
- 状态：hover、active、focus-visible、selected、invalid、disabled 全套语义 token。
- 动效：共享 CSS 时长为 120/160/240/480/580ms；减少动态效果时关闭位移，部分浮层保留短淡入淡出。

组件示例按名称平铺在 `src/*.tsx`，对应文档位于 `docs/components/*.md`。示例样式集中在 `src/styles/`，透明预览容器样式位于 `src/demo.css`。完整规范见 `docs/theme.md`。

## ButtonGroup

```tsx
import { ButtonGroup, ThemeButton } from "vercel-ui-theme"

;<ButtonGroup aria-label="文档操作">
  <ThemeButton variant="secondary">编辑</ThemeButton>
  <ThemeButton variant="secondary">复制</ThemeButton>
</ButtonGroup>
```

使用 `orientation="vertical"` 纵向排列。同组按钮使用相同尺寸；每个按钮保留自己的事件、禁用与加载状态，Tab 按顺序聚焦。

## 中后台 Demo

`docs/admin.md` 提供项目管理工作台，布局和交互组件统一从 `vercel-ui-theme` 导入，样式使用 `vercel-ui-theme/components.css`。`ThemeCard` 自动提供组件的样式作用域，不需要额外设置 demo 属性。

包入口包含 Input、Textarea、Field、Select、Checkbox、Tabs、Menu、Drawer、BottomSheet、Dialog、AlertDialog、Popover、Switch、Progress 和 Toast 的组合部件。Drawer 默认从右侧打开，BottomSheet 默认从底部打开；交互和无障碍行为由底层 ui-sdk 提供。

```tsx
import { ThemeCard, Input, Field, FieldLabel } from "vercel-ui-theme"
import "vercel-ui-theme/components.css"

;<ThemeCard>
  <Field>
    <FieldLabel>项目名称</FieldLabel>
    <Input placeholder="输入项目名称" />
  </Field>
</ThemeCard>
```

中后台组合使用 `ThemeRoot`、`AppShell`、`PageHeader`、`Panel`、`Grid`、`Stack`、`Inline`、`NavigationItem`、`Table`、`Stat`、`Badge`、`Text` 和 `EmptyState` 等库组件。示例没有单独的 CSS，也不覆盖交互组件的默认样式。
