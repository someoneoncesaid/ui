import { useEffect, useState } from "react"
import { ThemeButton, ThemeSwitch, type ThemeSwitchValue } from "@oncesaid/ui"
import { ThemeCard } from "../docs-site/components/theme-card"

function useSystemDark() {
  const [dark, setDark] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  )

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)")
    const update = () => setDark(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  return dark
}

export default function Demo() {
  const [mode, setMode] = useState<ThemeSwitchValue>("system")
  const systemDark = useSystemDark()
  const resolved =
    mode === "system" ? (systemDark ? "dark" : "light") : mode

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeSwitch revealOnChange value={mode} onValueChange={setMode} />
      </div>
      <p data-slot="log">
        模式：
        {mode === "system"
          ? `跟随系统（已解析为${resolved === "dark" ? "深色" : "浅色"}）`
          : mode === "dark"
            ? "深色"
            : "浅色"}
      </p>
      <ThemeCard appearance={resolved}>
        <h3>项目设置</h3>
        <p>切换主题开关，下方预览随外观同步变化。</p>
        <ThemeButton>保存更改</ThemeButton>
      </ThemeCard>
    </div>
  )
}
