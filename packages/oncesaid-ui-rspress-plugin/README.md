# @oncesaid/rspress-plugin

Rspress v2 的 demo 预览插件。它从组件文档里的 `<Demo name="..." />` 自动发现示例，生成源码清单，并提供：

- 全局 `<Demo>` MDX 组件，组件文档不需要 import。
- 预览卡片上的「预览 / 源码」标签、源码文件切换、复制和相对 import 跳转。
- 预览工具栏的桌面 / 移动端切换；移动端用 390px iframe 加载独立预览页，视口至少 640px 高，内容更高时自动增长，`@media` 查询会按真实窄视口生效。
- 工具栏二维码按钮：点击生成指向独立预览页（`embed=1` 移动布局）的二维码，扫码即可在手机上查看该 demo；二维码由 `qrcode` 依赖在浏览器端懒加载生成。
- `/preview?demo=<name>` 独立预览页。
- 可注入的预览卡片外壳（`frame`），插件本身不依赖任何 UI 库。

## 使用

```ts
// rspress.config.ts
import * as path from "node:path";
import { defineConfig } from "@rspress/core";
import { demoPlugin } from "@oncesaid/rspress-plugin";

export default defineConfig({
  root: path.join(__dirname, "docs"),
  plugins: [
    demoPlugin({
      docsDir: path.join(__dirname, "docs"),
      demosDir: path.join(__dirname, "../demos"),
      outFile: path.join(
        __dirname,
        ".rspress-plugin/demo-manifest.generated.ts"
      ),
      frame: path.join(__dirname, "../demos/demo-shell.tsx"),
      previewRoute: "/preview",
      brand: "Oncesaid UI",
      docsFallback: "/components/",
      labelOverrides: {
        "otp-input": "OTP Input",
      },
    }),
  ],
});
```

组件文档里直接写：

```mdx
# Button

<Demo name="button" />
```

`demos/button/index.tsx` 必须默认导出一个 React 组件。demo 名称按目录扁平化：`demos/button/index.tsx` 对应 `button`，`demos/button/form.tsx` 对应 `button-form`。

## 选项

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `docsDir` | `string` | 必填。Rspress 文档目录，用于扫描 `<Demo name="..." />`。 |
| `demosDir` | `string` | 必填。demo 源码目录，按 demo 名称查找：`<name>.tsx` / `<name>.ts`，或按组件目录归类后的 `<component>/index.tsx`（组件基础示例）与 `<component>/<scenario>.tsx`（对应 `<component>-<scenario>`）。 |
| `outFile` | `string` | 生成的 manifest 路径，默认 `<cwd>/.rspress-plugin/demo-manifest.generated.ts`。 |
| `sourceRoot` | `string` | 源码面板展示路径的根，默认 `demosDir` 的父目录。 |
| `labelOverrides` | `Record<string, string>` | 覆盖预览页和源码面板里的 demo 名称。 |
| `frame` | `string` | 默认导出 `{ name, children }` 组件的模块路径；用于注入主题外壳（例如本仓库 `demos/demo-shell.tsx` 中的本地 `ThemeCard`，它位于 `docs-site/components/`，不是包的公开导出）。 |
| `previewRoute` | `string \| false` | 独立预览路由，默认 `/preview`；传 `false` 关闭。 |
| `brand` | `string` | 预览页左上角品牌文字，默认取 Rspress `title`。 |
| `docsFallback` | `string` | 找不到所属文档时的回退链接，默认 `/components/`。 |

## frame 外壳

`frame` 指向一个默认导出组件，接收 `{ name, children }`：

```tsx
import type { ReactNode } from "react"
import { ThemedShell } from "my-design-system"

export default function DemoShell({ children }: { children: ReactNode }) {
  return <ThemedShell className="demo-frame">{children}</ThemedShell>
}
```

不传 `frame` 时使用插件内置的普通卡片外壳。插件的 toolbar CSS 会读取 `--tile-*`、`--duration-fast` 等变量；内置外壳提供了 Rspress 变量回退，注入自定义外壳时可以保留这些变量或覆盖插件 CSS。

## 行为说明

- 插件在 Rspress `config` 钩子里扫描文档并生成 manifest；`<Demo>` 名称列表变化后需要重启 dev server。demo 源码内容变化会通过 `?raw` loader 热更新。
- manifest 只包含 `demoComponents`、`demoSourceFiles`、`demoLabels`、`demoDocs` 和预览页选项；卡片的 frame 通过独立的 bundler alias 注入。
- 预览内容会被包在 `[data-example="<name>/basic"]` 中，组件库的 `@scope ([data-example], [data-theme-components])` 样式因此可以生效；toolbar 不在这个作用域内。
- 独立预览页通过 `addPages` 注入 `pageType: blank` 页面，并带 `robots: noindex`。
- 移动端预览通过 `/preview?demo=<name>&embed=1` 在 iframe 中渲染；embed 页面会把内容高度 postMessage 给父页面，iframe 高度自动跟随。`previewRoute: false` 时移动端切换会隐藏。
- 预览页和 `<Demo>` 都不在 SSR 阶段加载 demo 模块，只渲染加载占位；demo 在浏览器端动态 import。

## 包导出

- `@oncesaid/rspress-plugin`：插件工厂 `demoPlugin` / 默认导出。
- `@oncesaid/rspress-plugin/demo`：全局 `<Demo>` 组件（Rspress 会自动注册）。
- `@oncesaid/rspress-plugin/preview`：独立预览页组件。
- `@oncesaid/rspress-plugin/styles.css`：toolbar 与预览页样式（插件通过 `globalStyles` 自动加载）。
