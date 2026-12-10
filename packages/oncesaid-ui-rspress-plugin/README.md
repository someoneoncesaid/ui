# @oncesaid/rspress-plugin

Rspress v2 的 demo 预览与访问统计插件。它从组件文档里的 `<Demo name="..." />` 自动发现示例，生成源码清单，并提供：

- 全局 `<Demo>` MDX 组件，组件文档不需要 import。
- 预览卡片上的「预览 / 源码」标签、源码文件切换、复制和相对 import 跳转。
- 预览工具栏的桌面 / 移动端切换；移动端用 390px iframe 加载独立预览页，视口至少 640px 高，内容更高时自动增长，`@media` 查询会按真实窄视口生效。
- 工具栏二维码按钮：点击生成指向独立预览页（`embed=1` 移动布局）的二维码，扫码即可在手机上查看该 demo；二维码由 `qrcode` 依赖在浏览器端懒加载生成。
- `/preview?demo=<name>` 独立预览页。
- 可注入的预览卡片外壳（`frame`），插件本身不依赖任何 UI 库。
- 可选的 51.LA 访问统计（`analyticsPlugin`）：生产环境注入埋点 SDK，页脚展示累计/今日浏览等数据。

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

## 访问统计（51.LA）

与 astro-blog 同款方案：`analyticsPlugin` 在生产构建时向每页 `<head>` 注入 51.LA SDK 并 `LA.init`，同时注册一个全局组件，拉官方数据挂件 `quote.js` 的数字在页脚自行渲染（累计浏览 / 今日浏览 / 最近活跃）。

```ts
import { analyticsPlugin } from "@oncesaid/rspress-plugin";

export default defineConfig({
  plugins: [
    analyticsPlugin({
      id: process.env.LA_METRICS_ID?.trim() || undefined,
      ck: process.env.LA_METRICS_CK?.trim() || undefined,
      excludeRoutes: ["/preview", "/admin-preview"],
    }),
  ],
});
```

在 [51.la](https://51.la) 后台为本站新建统计站点，拿到统计 ID 后通过环境变量传入（本地 shell、`LA_METRICS_ID=xxx pnpm docs:dev`；CI 用仓库 Variables）。页脚数字来自「配置 → 参数设置 → 数据挂件」，需在后台开启（开启后约 10 分钟生成，地址默认按 `https://v6-widget.51.la/v6/<id>/quote.js` 推导）。

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `enable` | `boolean` | 总开关，默认 `true`；未配 `id` 时插件整体不生效（构建时打印一行提示）。 |
| `id` | `string` | 51.LA 统计 ID（后台「统计设置 → 参数」），必填才启用。 |
| `ck` | `string` | 统计 ck，默认等于 `id`。 |
| `sdk` | `string` | SDK 地址，默认 `https://sdk.51.la/js-sdk-pro.min.js`。 |
| `widget` | `string` | 数据挂件 `quote.js` 地址，默认按 `id` 推导。 |
| `autoTrack` | `boolean` | 自动跟踪路由变化，默认 `true`。 |
| `hashMode` | `boolean` | 监听 URL hash 变化，默认 `true`。 |
| `excludeRoutes` | `string[]` | 不注入 SDK 的路由（如内部预览页）。 |
| `stats` | `SiteMetricStat[]` | 页脚展示的指标（quote.js 的 0-6 号数据），默认累计浏览（6）/ 今日浏览（2）/ 最近活跃（0，带状态点）。 |

行为说明：

- SDK 只在生产构建注入（51.LA 会拒绝 localhost 等 Referer）；页脚数字在开发环境也会拉取真实挂件数据，未开启挂件或拉取失败时整条不展示，不留空壳。
- `excludeRoutes` 命中的路由（按 `routePath` / `pureRoutePath` 匹配）不注入 SDK；页脚统计条则在 Rspress `blank` 页面（如独立预览页）不渲染。
- 页脚统计条是全站页脚通栏（浅色背景带 + 版心宽容器居中三项指标），不进文档正文列、也不挤页眉，与 Rspress 首页页脚同一视觉语言。
- 本地改 `id` 后重新构建需清 Rspress 持久化缓存（删应用 `node_modules/.cache`，或构建时设 `RSPRESS_PERSISTENT_CACHE=false`），否则缓存的全局组件可能还用旧 widget URL（`<head>` 里的 SDK 初始化不受影响，两处会不一致）。CI 全新构建无此问题。
- 插件通过 `globalUIComponents` 注册展示组件并加载 `metrics.css`，样式使用 `--rp-c-*` 变量，跟随站点主题。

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

- `@oncesaid/rspress-plugin`：插件工厂 `demoPlugin`（默认导出）与 `analyticsPlugin`。
- `@oncesaid/rspress-plugin/demo`：全局 `<Demo>` 组件（Rspress 会自动注册）。
- `@oncesaid/rspress-plugin/preview`：独立预览页组件。
- `@oncesaid/rspress-plugin/styles.css`：toolbar 与预览页样式（插件通过 `globalStyles` 自动加载）。
- `@oncesaid/rspress-plugin/metrics.css`：页脚访问统计条样式（`analyticsPlugin` 通过 `globalStyles` 自动加载）。
