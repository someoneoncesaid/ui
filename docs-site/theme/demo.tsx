import { useEffect, useState, type ComponentType } from "react"
import { DemoFrame } from "../../demos/demo-frame"
import { demoComponents } from "./demo-manifest.generated"

type LoadState = "loading" | "ready" | "missing"

/**
 * Rspress component pages render this instead of importing a demo file
 * directly. DemoFrame stays the single place that owns the theme card,
 * preview/source tabs and the standalone preview action.
 */
export function Demo({ name }: { name: string }) {
  const [Example, setExample] = useState<ComponentType | null>(null)
  const [state, setState] = useState<LoadState>("loading")

  useEffect(() => {
    let active = true
    setExample(null)
    const loader = demoComponents[name]

    if (!loader) {
      setState("missing")
      return
    }

    setState("loading")
    loader()
      .then((module) => {
        if (!active) return
        setExample(() => module.default)
        setState("ready")
      })
      .catch(() => {
        if (active) setState("missing")
      })

    return () => {
      active = false
    }
  }, [name])

  return (
    <DemoFrame name={name}>
      {Example ? (
        <Example />
      ) : (
        <p className="demo-loading" role="status">
          {state === "missing" ? `未找到示例 ${name}` : "正在加载示例…"}
        </p>
      )}
    </DemoFrame>
  )
}
