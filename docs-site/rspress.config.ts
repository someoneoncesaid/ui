import * as path from "node:path";
import { defineConfig } from "@rspress/core";
import { pluginApiDocgen } from "@rspress/plugin-api-docgen";
import { pluginLlms } from "@rspress/plugin-llms";
import { analyticsPlugin, demoPlugin } from "@oncesaid/rspress-plugin";
import { apiComponents } from "./api/components";

// 51.LA 访问统计（埋点 + 页脚展示）：在 51.la 后台为本站新建统计站点后，
// 把统计 ID 配到环境变量 LA_METRICS_ID（ck 与 ID 不同时再配 LA_METRICS_CK）。
// 本地：LA_METRICS_ID=xxx pnpm docs:dev；CI：仓库 Settings → Secrets and
// variables → Actions 的 Variables 或同名 Secrets（workflow 两者都认）。
// 未配置时插件自动跳过：
// 不加载 SDK，页脚也不展示。数据挂件要在后台「配置 → 参数设置 → 数据挂件」开启。
const laMetricsId = process.env.LA_METRICS_ID?.trim() || undefined;
const laMetricsCk = process.env.LA_METRICS_CK?.trim() || undefined;

const docgenTsconfig = path.join(
  __dirname,
  "../packages/ui/tsconfig.docgen.json"
);
const apiEntries = Object.fromEntries(
  apiComponents.map((slug) => [slug, `docs-site/api/${slug}.tsx`])
);
const apiTsconfigPath = Object.fromEntries(
  apiComponents.map((slug) => [slug, docgenTsconfig])
);

export default defineConfig({
  root: path.join(__dirname, "docs"),
  lang: "zh",
  title: "Oncesaid UI",
  description: "基于 ui-sdk React 的组件包文档。",
  // GitHub Pages serves project sites from /<repo>/. The deploy workflow sets
  // DOCS_BASE=/ui/; local dev and preview stay at the site root.
  base: process.env.DOCS_BASE ?? "/",
  icon: "/logo.svg",
  // 使用 @rspress/plugin-llms 生成 llms.txt，关闭内置 SSG-MD。
  llms: false,
  globalStyles: path.join(__dirname, "styles/index.css"),
  plugins: [
    pluginLlms({
      // 独立预览页是内部页面，不进入 llms.txt 索引。
      exclude: ({ page }) =>
        page.routePath === "/admin-preview" || page.routePath === "/preview",
    }),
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
        "date-range-picker-unavailable": "Date Range Picker · 不可用日期",
        "otp-input": "OTP Input",
        "select-multiple": "Select · 多选",
      },
    }),
    analyticsPlugin({
      id: laMetricsId,
      ck: laMetricsCk,
      // 独立预览等内部页面不采集、不在页脚展示统计条。
      excludeRoutes: ["/preview", "/admin-preview"],
    }),
    pluginApiDocgen({
      appDir: path.join(__dirname, ".."),
      apiParseTool: "react-docgen-typescript",
      entries: apiEntries,
      parseToolOptions: {
        "react-docgen-typescript": {
          tsconfigPath: apiTsconfigPath,
          shouldRemoveUndefinedFromOptional: true,
        },
      },
    }),
  ],
  themeConfig: {
    llmsUI: true,
  },
  builderConfig: {
    resolve: {
      alias: {
        "@oncesaid/ui": path.join(__dirname, "../packages/ui/src/index.tsx"),
        "@oncesaid/ui/components.css": path.join(
          __dirname,
          "../packages/ui/src/components.css"
        ),
        "@oncesaid/ui/theme.css": path.join(
          __dirname,
          "../packages/ui/src/theme.css"
        ),
      },
      dedupe: ["react", "react-dom"],
    },
  },
});
