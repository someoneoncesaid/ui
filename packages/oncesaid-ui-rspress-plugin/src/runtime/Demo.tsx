import { useEffect, useState, type ComponentType } from "react"
import { demoComponents } from "@rspress-plugin/oncesaid-ui-demo-manifest"
import { DemoFrame } from "./DemoFrame.js"

type LoadState = "loading" | "ready" | "missing"

/**
 * Global Rspress MDX component. Docs render `<Demo name="button" />` without
 * importing anything; the plugin discovers the references at build time.
 */
export default function Demo({ name }: { name: string }) {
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
