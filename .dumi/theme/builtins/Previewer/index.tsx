import type { IPreviewerProps } from "dumi"
import OriginalPreviewer from "dumi/theme-default/builtins/Previewer"
import DemoShell from "../../../../demos/demo-shell"

/* Demos that already render their own full-page layout or iframe. */
const fullPageDemos = new Set([
  "demos/theme-demo.tsx",
  "demos/design-tokens.tsx",
  "demos/admin-demo.tsx",
])

/**
 * Dumi previewer wrapper: component demos only export their example, so the
 * theme Scope lives here instead of inside every demo file.
 */
export default function Previewer(props: IPreviewerProps) {
  const { filename, iframe, _live_in_iframe, children } = props
  const skip =
    Boolean(iframe) ||
    Boolean(_live_in_iframe) ||
    Boolean(filename && fullPageDemos.has(filename))

  if (skip) return <OriginalPreviewer {...props} />

  return (
    <OriginalPreviewer {...props}>
      <DemoShell>
        <div data-example={`${filename ?? "demo"}/basic`}>{children}</div>
      </DemoShell>
    </OriginalPreviewer>
  )
}
