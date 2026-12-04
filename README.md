# Vercel UI Theme

基于 ui-sdk React 的 Graphite / Cobalt 主题组件。需要 React 19。

- `npm ci` 安装锁定的依赖。
- `npm run dev` 启动 dumi 文档站，首页可切换色调、明暗外观并体验核心组件。
- `npm test` 运行主题 API、设计 token 与对比度检查。
- `npm run test:browser` 在本地文档站上检查四种视口、交互与截图；默认访问 `http://127.0.0.1:4173/`，可用 `THEME_TEST_URL` 覆盖。
- `npm run build` 生成组件模块、CSS 和 TypeScript 声明到 dist。
- `npm run docs:build` 生成静态文档站到 docs-dist。

## 使用

```tsx
import { ThemeCard, ThemeButton } from "vercel-ui-theme"
import "@ui-sdk/core/web.css"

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

- 色彩：冷灰中性色层级 + 钴蓝操作色。
- 形状：控件 8px、卡片与弹层 12px、菜单行 6px。
- 边框：所有控件固定 1px；按钮和输入类控件使用同一条轻描边，点击与输入时保持颜色和粗细不变。
- 状态：hover、active、focus-visible、selected、invalid、disabled 全套语义 token。
- 动效：100–320ms 的分层时长，弹簧收敛，尊重 `prefers-reduced-motion`。

组件示例按名称平铺在 `src/*.tsx`，对应文档位于 `docs/components/*.md`。示例样式集中在 `src/styles/`，透明预览容器样式位于 `src/demo.css`。完整规范见 `docs/theme.md`。

## ButtonGroup

```tsx
import { ButtonGroup, ThemeButton } from "vercel-ui-theme"

<ButtonGroup aria-label="文档操作">
  <ThemeButton variant="secondary">编辑</ThemeButton>
  <ThemeButton variant="secondary">复制</ThemeButton>
</ButtonGroup>
```

使用 `orientation="vertical"` 纵向排列。同组按钮使用相同尺寸；每个按钮保留自己的事件、禁用与加载状态，Tab 按顺序聚焦。
