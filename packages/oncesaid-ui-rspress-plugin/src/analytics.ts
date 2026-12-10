import path from "node:path"
import { fileURLToPath } from "node:url"
import type { RspressPlugin, UserConfig } from "@rspress/core"
import type { AnalyticsPluginOptions } from "./types.js"

const here = path.dirname(fileURLToPath(import.meta.url))

const DEFAULT_SDK = "https://sdk.51.la/js-sdk-pro.min.js"

const normalizeRoute = (route: string) => {
  const withLeadingSlash = route.startsWith("/") ? route : `/${route}`
  return withLeadingSlash.replace(/\/+$/, "") || "/"
}

const escapeAttr = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")

/**
 * 51.LA 访问统计插件：生产环境向 <head> 注入 SDK 并初始化埋点，
 * 同时注册全局组件，在页脚展示累计/今日浏览等数据。
 *
 * 未配置 id（或 enable: false）时插件整体不生效：不加载 SDK、页脚也不展示。
 */
export function analyticsPlugin(
  options: AnalyticsPluginOptions = {}
): RspressPlugin {
  const id = options.id?.trim() ?? ""
  const ck = options.ck?.trim() || id
  const sdk = options.sdk ?? DEFAULT_SDK
  const widget =
    options.widget?.trim() ||
    (id ? `https://v6-widget.51.la/v6/${id}/quote.js` : "")
  const autoTrack = options.autoTrack ?? true
  const hashMode = options.hashMode ?? true
  const enabled = options.enable !== false && Boolean(id && ck && widget)
  const excludedRoutes = new Set(
    (options.excludeRoutes ?? []).map(normalizeRoute)
  )

  if (!enabled && options.enable !== false) {
    console.warn(
      "[@oncesaid/rspress-plugin/analytics] 未配置 51.LA 统计 id，访问统计已跳过；" +
        "在 51.la 后台为本站新建统计站点后，把 id 传给 analyticsPlugin 即可启用。"
    )
  }

  // 广告拦截插件有时会拦掉 SDK，加载失败时靠 window.LA 守卫静默跳过。
  // 注意不能带 charset 属性：Rspress SSG 走 unhead 的模板解析，
  // 带 charset 的 script 会被误丢（SDK 本身按 UTF-8 加载，无需声明）。
  const headScript = enabled
    ? `<script id="LA_COLLECT" src="${escapeAttr(sdk)}"></script>` +
      `<script>if(window.LA){LA.init({id:${JSON.stringify(id)},ck:${JSON.stringify(ck)},autoTrack:${autoTrack},hashMode:${hashMode}});}</script>`
    : ""

  const plugin: RspressPlugin = {
    name: "@oncesaid/rspress-plugin-analytics",

    ...(enabled
      ? {
          globalStyles: "@oncesaid/rspress-plugin/metrics.css",
          globalUIComponents: [
            [
              path.join(here, "runtime/SiteMetrics.js"),
              {
                widget,
                ...(options.stats ? { stats: options.stats } : {}),
              },
            ] as [string, Record<string, unknown>],
          ],
        }
      : {}),

    config(config: UserConfig, _utils, isProd: boolean) {
      // 51.LA 的 SDK 会拒绝 localhost 等 Referer（返回 403），只在生产构建注入。
      if (!enabled || !isProd) return config
      return {
        ...config,
        head: [
          ...(config.head ?? []),
          (route) => {
            if (
              excludedRoutes.has(normalizeRoute(route.routePath)) ||
              excludedRoutes.has(normalizeRoute(route.pureRoutePath))
            ) {
              return undefined
            }
            return headScript
          },
        ],
      }
    },
  }

  return plugin
}

export default analyticsPlugin
