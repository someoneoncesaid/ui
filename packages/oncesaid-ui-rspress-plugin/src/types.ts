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
