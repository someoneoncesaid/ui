import type { ReactNode } from "react"

export type DemoSourceFile = {
  /** Repo-relative path shown in the source panel, e.g. "demos/log.ts". */
  path: string
  /** Lazily loads the raw source text. */
  load: () => Promise<{ default: string }>
}

export type DemoFrameComponentProps = {
  name: string
  children: ReactNode
}

export type DemoPreviewOptions = {
  route: string
  brand: string
  brandHref: string
  docsFallback: string
}

export type DemoPluginOptions = {
  /** Absolute path to the Rspress docs directory used to discover <Demo>. */
  docsDir: string
  /** Absolute path to the demo source directory. */
  demosDir: string
  /** Generated manifest file. Defaults to <cwd>/.rspress-plugin/demo-manifest.generated.ts. */
  outFile?: string
  /** Root used to shorten source paths in the source panel. Defaults to the demosDir parent. */
  sourceRoot?: string
  /** Display labels for specific demo keys. */
  labelOverrides?: Record<string, string>
  /**
   * Module that default-exports the preview card shell.
   * Receives { name, children }. Defaults to the plugin's plain shell.
   */
  frame?: string
  /** Standalone preview route. Defaults to "/preview"; false disables the page. */
  previewRoute?: string | false
  /** Brand shown on the preview page. Defaults to the Rspress site title. */
  brand?: string
  /** Docs route used when a demo has no owning page. Defaults to "/components/". */
  docsFallback?: string
}

/** One metric shown in the footer, by its index in the 51.LA data widget (quote.js, 0-6). */
export type SiteMetricStat = {
  /** Index in quote.js data: 0 最近活跃 / 1 今日人数 / 2 今日访问 / 3 昨日人数 / 4 昨日访问 / 5 本月访问 / 6 总访问量. */
  index: number
  label: string
  /** Render the status dot and light it up while the value is positive. */
  live?: boolean
}

export type AnalyticsPluginOptions = {
  /** Master switch. Defaults to true; the plugin stays off until `id` is set. */
  enable?: boolean
  /** 51.LA site id, from 后台「统计设置 → 参数」. */
  id?: string
  /** 51.LA ck; defaults to `id` (they are equal for most sites). */
  ck?: string
  /** SDK script URL. Defaults to https://sdk.51.la/js-sdk-pro.min.js. */
  sdk?: string
  /**
   * Data widget URL used for the footer display. Defaults to
   * https://v6-widget.51.la/v6/<id>/quote.js; enable it in the 51.LA console
   * under「配置 → 参数设置 → 数据挂件」first (takes ~10 minutes to generate).
   */
  widget?: string
  /** Track SPA route changes automatically. Defaults to true. */
  autoTrack?: boolean
  /** Also track URL hash changes. Defaults to true. */
  hashMode?: boolean
  /** Routes that skip the SDK script, e.g. internal preview pages (/preview). */
  excludeRoutes?: string[]
  /** Footer metrics to display. Defaults to 累计浏览 / 今日浏览 / 最近活跃. */
  stats?: SiteMetricStat[]
}

export type GenerateDemoManifestOptions = {
  docsDir: string
  demosDir: string
  outFile: string
  sourceRoot: string
  labelOverrides?: Record<string, string>
  brand: string
  previewRoute: string
  docsFallback: string
}
