declare module "*.css"

declare module "@rspress-plugin/oncesaid-ui-demo-manifest" {
  import type { ComponentType } from "react"

  type DemoSourceFile = {
    path: string
    load: () => Promise<{ default: string }>
  }

  type DemoPreviewOptions = {
    route: string
    brand: string
    brandHref: string
    docsFallback: string
  }

  export const demoComponents: Record<
    string,
    () => Promise<{ default: ComponentType }>
  >
  export const demoSourceFiles: Record<string, DemoSourceFile[]>
  export const demoScopes: Record<string, string>
  export const demoLabels: Record<string, string>
  export const demoDocs: Record<string, string>
  export const previewOptions: DemoPreviewOptions
}

declare module "@rspress-plugin/oncesaid-ui-demo-frame" {
  import type { ComponentType, ReactNode } from "react"

  type DemoFrameComponentProps = {
    name: string
    children: ReactNode
  }

  const Frame: ComponentType<DemoFrameComponentProps>
  export default Frame
}
