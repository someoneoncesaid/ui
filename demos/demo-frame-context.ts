import { createContext, type ReactNode } from "react"

export type DemoSourceFile = {
  /** Repo-relative path shown in the source panel, e.g. "demos/log.ts". */
  path: string
  /** Lazily loads the raw source text. */
  load: () => Promise<{ default: string }>
}

export type DemoFrameTools = {
  /** Raw sources for a demo, main file first, then its local imports. */
  sourceFiles: Record<string, DemoSourceFile[]>
  /** Builds the standalone preview URL for a demo key. */
  previewHref: (key: string) => string
  /**
   * Rspress highlights the raw source with the docs code theme.
   * `resolveImport` maps an in-file relative import to a shown source file.
   */
  renderCode?: (
    code: string,
    options: {
      resolveImport?: (specifier: string) => string | undefined
      onOpenFile?: (path: string) => void
    }
  ) => ReactNode
}

/**
 * Supplied by the Rspress theme only. Dumi already ships its own preview
 * toolbar, so it leaves this empty and DemoFrame stays a plain card.
 */
export const DemoFrameToolsContext = createContext<DemoFrameTools | null>(null)
