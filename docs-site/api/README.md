# API 文档入口

`@rspress/plugin-api-docgen` 通过这里每个文件生成对应组件页的 API 表格。

入口文件只做一件事：从源码重新导出目标组件。这样表格只包含目标组件，同时保留真实的 Props、默认值和 JSDoc，不会复制一份 Props 定义。

```tsx
export { Button } from "../../packages/ui/src/button"
```

新增组件 API 表格时：

1. 在 `packages/ui/src` 给公开 props 补 JSDoc。
2. 在这里新增 `<slug>.tsx`，重新导出目标组件，并在 `components.ts` 的 `apiComponents` 里加入 slug。
3. 在对应的 MDX 页面写 `<API moduleName="<slug>" />`。

生成配置在 `docs-site/rspress.config.ts`，解析使用 `packages/ui/tsconfig.docgen.json`。
