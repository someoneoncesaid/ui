import path from "node:path"
import { fileURLToPath } from "node:url"
import type { RspressPlugin } from "@rspress/core"
import { generateDemoManifest } from "./manifest.js"
import type { DemoPluginOptions } from "./types.js"

const here = path.dirname(fileURLToPath(import.meta.url))

const MANIFEST_ID = "@rspress-plugin/oncesaid-ui-demo-manifest"
const FRAME_ID = "@rspress-plugin/oncesaid-ui-demo-frame"

const normalizeRoute = (route: string) => {
  const withLeadingSlash = route.startsWith("/") ? route : `/${route}`
  return withLeadingSlash.replace(/\/+$/, "") || "/"
}

export type { DemoPluginOptions } from "./types.js"
export { analyticsPlugin } from "./analytics.js"
export type {
  AnalyticsPluginOptions,
  SiteMetricStat,
} from "./types.js"

export function demoPlugin(options: DemoPluginOptions): RspressPlugin {
  const cwd = process.cwd()
  const docsDir = path.resolve(cwd, options.docsDir)
  const demosDir = path.resolve(cwd, options.demosDir)
  const outFile = path.resolve(
    cwd,
    options.outFile ?? ".rspress-plugin/demo-manifest.generated.ts"
  )
  const sourceRoot = options.sourceRoot
    ? path.resolve(cwd, options.sourceRoot)
    : path.dirname(demosDir)
  const frame = options.frame
    ? path.resolve(cwd, options.frame)
    : path.join(here, "runtime/DefaultFrame.js")
  const previewRoute =
    options.previewRoute === false
      ? null
      : normalizeRoute(options.previewRoute ?? "/preview")
  const docsFallback = options.docsFallback ?? "/components/"

  return {
    name: "@oncesaid/rspress-plugin",

    // Resolved from the consumer's node_modules, so pnpm/workspace layouts and
    // absolute plugin paths do not leak into the generated config.
    globalStyles: "@oncesaid/rspress-plugin/styles.css",
    markdown: {
      // Rspress derives the binding from the specifier basename: "demo" -> Demo.
      globalComponents: ["@oncesaid/rspress-plugin/demo"],
    },

    builderConfig: {
      resolve: {
        alias: {
          [MANIFEST_ID]: outFile,
          [FRAME_ID]: frame,
        },
      },
    },

    async config(config) {
      await generateDemoManifest({
        docsDir,
        demosDir,
        outFile,
        sourceRoot,
        labelOverrides: options.labelOverrides,
        brand: options.brand ?? config.title ?? "Docs",
        previewRoute: previewRoute ?? "",
        docsFallback,
      })
      return config
    },

    addPages() {
      if (!previewRoute) return []

      return [
        {
          routePath: previewRoute,
          content: `---
pageType: blank
title: 组件预览
description: 单个组件的独立预览
head:
  - - meta
    - name: robots
      content: noindex
---

import PreviewPage from "@oncesaid/rspress-plugin/preview";

<PreviewPage />
`,
        },
      ]
    },
  }
}

export default demoPlugin
