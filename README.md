# @oncesaid/ui

@oncesaid/ui 是一个基于 ui-sdk React 的组件包，每个组件都可以直接使用。需要 React 19。

- `pnpm install` 安装 workspace 依赖。
- `pnpm dev` 启动 Rspress 文档站，首页可切换色调、明暗外观并体验核心组件。
- `pnpm test` 运行主题 API、设计 token 与对比度检查。
- `pnpm run test:browser` 运行全部浏览器检查；`pnpm run test:browser popups palette` 只运行指定套件，`pnpm run test:browser --list` 查看全部套件。各套件通过 `THEME_TEST_URL` 指定目标文档站地址（例如 `popups` 检查字号与间距，`dialog` 检查尺寸与焦点）。
- `pnpm build` 递归构建 `packages/*`，生成组件模块、CSS 和 TypeScript 声明。
- `pnpm docs:build` 生成静态 Rspress 文档站到 `docs-site/doc_build`。

## 仓库结构

仓库使用 pnpm workspaces：

- `packages/ui`：基础包 `@oncesaid/ui`，组件源码在 `packages/ui/src/`。
- `packages/filter-bar`：搜索筛选栏与页面框架 `@oncesaid/filter-bar`，中后台 demo 复用。
- `packages/oncesaid-ui-rspress-plugin`：Rspress demo 预览插件。
- `demos/`、`docs-site/`、`tests/`：示例、Rspress 文档和测试。

## Rspress 文档站

`docs-site/` 是 Rspress 文档站，demo 预览由 `@oncesaid/rspress-plugin` 提供：

- `pnpm docs:dev` 启动开发服务器。
- `pnpm docs:build` 生成静态站点到 `docs-site/doc_build`。
- `pnpm docs:preview` 预览构建产物。
- 组件文档直接写 `<Demo name="button" />`，无需 import；预览卡片支持「预览 / 源码」切换，工具栏可切换桌面 / 移动端，并可通过「新窗口」打开 `/preview?demo=button` 独立预览。
- 组件页的 API 表格由 `@rspress/plugin-api-docgen` 根据 `packages/ui/src` 的 Props 类型和 JSDoc 自动生成；需要 API 表格的组件在 `docs-site/api/` 有一个只引用真实 Props 类型的入口文件。
- 新增公开 props 时补上 JSDoc，API 表格会自动出现对应行。Props 完全继承自 ui-sdk 的组件（如 Label、Separator）暂不生成表格，需要时可补一个 API 入口。
- 新增 demo 名称后需要重启 Rspress dev server，插件会在启动时重新生成 demo manifest。

### 部署到 GitHub Pages

`.github/workflows/deploy-pages.yml` 会在推送到 `main` 或手动触发时构建 `docs-site/doc_build`，并发布到 <https://someoneoncesaid.github.io/ui/>。

- 如果 Pages 尚未启用，在仓库 **Settings → Pages → Build and deployment** 将 **Source** 设为 **GitHub Actions**。
- 工作流用 `DOCS_BASE=/ui/` 设置 Rspress 的 `base`；本地开发和构建默认仍使用站点根路径。

### 部署到 Cloudflare Workers

同一文档站也可以部署到 Cloudflare：根目录的 `wrangler.jsonc` 把 Workers 的静态资源目录指向 `docs-site/doc_build`（纯静态站不需要 Worker 脚本），`not_found_handling: "404-page"` 让未知路径返回 Rspress 的 `404.html`，干净 URL 由 `html_handling: "auto-trailing-slash"` 默认行为处理。

`.github/workflows/deploy-cloudflare.yml` 会在推送到 `main` 或手动触发时构建并发布：

- Cloudflare 挂站点根路径，工作流用 `DOCS_BASE=/` 建一份产物（与 GitHub Pages 的 `/ui/` 产物各建一次，互不共用）；两个渠道的 51.LA 统计 ID（`LA_METRICS_ID` / `LA_METRICS_CK` 仓库 Variables）共用同一套。埋点是构建时写入 `<head>` 的静态脚本、页脚挂件接口返回 `Access-Control-Allow-Origin: *`，在 Cloudflare 上照常工作；但绑自定义域名后不要开 Rocket Loader / Auto Minify 改写脚本（`*.workers.dev` 子域不受区级优化影响）。
- 首次部署前在仓库 **Settings → Secrets and variables → Actions → Secrets** 配置：
  - `CLOUDFLARE_API_TOKEN`：Cloudflare **My Profile → API Tokens** 创建，权限用 Workers Scripts: Edit（限定到你的账号）。
  - `CLOUDFLARE_ACCOUNT_ID`：Cloudflare 账号 ID（Workers & Pages 页右侧可见）。
- 部署成功后项目默认在 `https://oncesaid-ui-docs.<你的子域>.workers.dev`；绑自定义域名在 Cloudflare **Workers & Pages → 项目 → Settings → Domains & Routes → Add custom domain**（域名 DNS 在同账号时自动配好证书与解析）。
- 本地预览产物：`pnpm docs:build && pnpm exec wrangler dev`。

## 使用

```tsx
import { ThemeRoot, ThemeButton } from "@oncesaid/ui"
import "@oncesaid/ui/components.css"

export function Example() {
  return (
    <ThemeRoot tone="white" appearance="dark">
      <ThemeButton variant="primary">保存更改</ThemeButton>
      <ThemeButton variant="ghost">取消</ThemeButton>
    </ThemeRoot>
  )
}
```

`ThemeRoot` 是整页主题作用域，提供 `--tile-*` 与 ui-sdk 的 `--ui-*` token。支持 white、paper、ink、klein、apple、field、canvas、rednote、jike、xiaoyuzhou、cherry、board、native 十三种色调，以及 light / dark 外观。`field` 为浅灰机身配黑色小屏与信号橙的仪器风色调（深色为常亮屏幕模式），另提供 `--tile-screen`、`--tile-signal` 与 `--tile-encoder-*` 屏幕/信号 token。`canvas` 为灰绿纸面、发丝线数据表配橙色选中光标的编辑器画布风色调。`xiaoyuzhou` 为浅蓝纸底配纯白纸面与播放蓝胶囊的音频卡片风色调（页顶天光雾、柔阴影、双色声波语义），纯播放蓝在 `--tile-signal` 只作声波图形。`cherry` 为暖纸底 `#fcfbf8` 配石墨字与发丝线的暖纸笔记风色调（樱桃红只作选中字形与光标、带字强调加深为 `#c93a3e`，另提供 `--tile-shelf`、`--tile-cherry` 与 `--tile-sidebar*` 笔记色板 token）。`board` 为白画布点阵配蓝选框与黑胶囊主按钮的协作画布风色调（纯选框蓝在 `--tile-select` 只作图形、带字选中填充加深为 `#0b76cc`，五色只落在光标与名牌上）。`native` 为系统原生风色调：暖白画布配页顶天光雾与磨砂玻璃面板，软琥珀只作当前标记，发光色 `#f2c97a` 只作氛围光与主按钮胶囊填充（墨字），表现层见 `theme-native.css`。非默认色调的 token 与表现层拆为单独文件，用到哪个主题就额外引入哪个（写在 `components.css` 之后）：`import "@oncesaid/ui/theme-canvas.css"`，未引入的主题不会进入产物。

`ThemeButton` 支持 primary、secondary、ghost、danger 四种变体和 sm、md、lg 三档尺寸，其他属性透传给 ui-sdk Button。

## 设计系统

新增组件时参照 [视觉规范](VISUAL_GUIDELINES.md)，其中整理了 token 选型、尺寸与圆角、状态与动效、同类组件参考及验收清单。

- 色彩：默认 white 主题使用中性灰阶、状态色与明暗角色色，其余五种色调保留。
- 形状：控件 18px、弹层 26px、内容容器 34px；具体组件使用自己的边缘圆角。
- 边框：输入框使用 1px 描边，以颜色变化反馈悬停和焦点。
- 状态：hover、active、focus-visible、selected、invalid、disabled 全套语义 token。
- 动效：共享 CSS 时长为 120/160/240/480/580ms；减少动态效果时关闭位移，部分浮层保留短淡入淡出。

组件源码位于 `packages/ui/src/`，示例位于 `demos/<组件>/`（基础示例为 `index.tsx`，变体按场景命名，如 `button/form.tsx`），对应文档在 `docs-site/docs/components/*.mdx`。组件样式集中在 `packages/ui/src/styles/`，透明预览容器样式位于 `demos/demo.css`。完整规范见 `docs-site/docs/theme.mdx`；主题页内嵌可交互的 Token 面板，支持切换色调与外观、查看计算值并复制变量。

## ButtonGroup

```tsx
import { ButtonGroup, ThemeButton } from "@oncesaid/ui"

;<ButtonGroup aria-label="文档操作">
  <ThemeButton variant="secondary">编辑</ThemeButton>
  <ThemeButton variant="secondary">复制</ThemeButton>
</ButtonGroup>
```

使用 `orientation="vertical"` 纵向排列。同组按钮使用相同尺寸；每个按钮保留自己的事件、禁用与加载状态，Tab 按顺序聚焦。

## 组件 API

常用组件提供简单 props，内部已经组合好子部件：

```tsx
import { Input, Select } from "@oncesaid/ui"
import "@oncesaid/ui/components.css"

<Input
  label="网站"
  prefix="https://"
  placeholder="example.com"
  description="显示在公开主页上。"
  clearable
/>

<Select
  label="角色"
  placeholder="选择角色"
  options={[
    { value: "viewer", label: "Viewer" },
    { value: "editor", label: "Editor" },
  ]}
/>
```

- Input/Textarea 支持 `label`、`description`、`error`；Input 还支持 `prefix` 和 `clearable`。
- Search 是带搜索图标与清除按钮的搜索框（原生 `type="search"`，清除槽位常驻），支持 `label`、`description`、`error`，`clearable={false}` 可隐藏清除按钮。
- Select、Listbox、RadioGroup、SegmentedControl 使用 `options`；Tabs、Accordion、Carousel、Timeline、Tree、Waterfall、Menu、Menubar、Command 使用 `items`。
- SortableDataTable 使用 `rows`/`columns`/`rowKey`，支持表头排序与可选的行选择（`selectable`）。
- Checkbox/Switch 使用 `label`；NumberInput、PasswordInput、OTPInput、Rating、Slider、Meter、Progress 支持 `label`。
- Dialog、AlertDialog、Drawer、BottomSheet、Popover 支持 `trigger`、`title`、`description`、`footer`；Drawer 默认右侧，BottomSheet 默认底部并带拖拽手柄。
- Calendar 直接传日期即可渲染完整日历；DatePicker、DateRangePicker、TimePicker 支持 `label` 与默认值。
- TriggerMenu、TokenInput 支持 `triggers`；FileInput 支持 `dropLabel`、`triggerLabel`；ScrollArea 直接包内容。
- 需要自定义结构时，仍可使用同名的子部件导出。

## 中后台 Demo

`docs-site/docs/admin.mdx` 提供项目管理工作台，布局和交互组件统一从 `@oncesaid/ui` 导入，样式使用 `@oncesaid/ui/components.css`。`ThemeRoot` 自动提供组件的样式作用域，不需要额外设置 demo 属性。

包入口导出文档中的全部组件及其子部件，Accordion、Calendar、DatePicker、Select、Combobox、Menu、Dialog、Drawer、BottomSheet 等都可以直接从 `@oncesaid/ui` 导入。示例统一使用包入口，样式通过 `@oncesaid/ui/components.css` 加载。Drawer 默认从右侧打开，BottomSheet 默认从底部打开；交互和无障碍行为由底层 ui-sdk 提供。

```tsx
import { ThemeRoot, Input, Field, FieldLabel } from "@oncesaid/ui"
import "@oncesaid/ui/components.css"

;<ThemeRoot>
  <Field>
    <FieldLabel>项目名称</FieldLabel>
    <Input placeholder="输入项目名称" />
  </Field>
</ThemeRoot>
```

中后台组合使用 `ThemeRoot`（`@oncesaid/ui`）与 `@oncesaid/filter-bar` 的 `ScreenShell`、`FilterMenu` 等页面框架组件，再加 demo 本地的布局辅助（`demos/layout.tsx`/`layout.css`，不属于包的公开导出）；页面框架样式需引入 `@oncesaid/filter-bar/styles.css`。示例不覆盖交互组件的默认样式。

## 发布

推送到 `v*` tag 会触发 GitHub Actions，把 `@oncesaid/ui`、`@oncesaid/filter-bar` 和 `@oncesaid/rspress-plugin` 发布到阿里云效 Packages。`main` 分支和 tag 发布正式版本（`latest`），其他分支手动运行默认发布 `beta` 版本；版本号自动自增（正式版 patch +1，beta 的 `-beta.N` +1）。配置方式、版本流程和本地发布命令见 [PUBLISHING.md](PUBLISHING.md)。
