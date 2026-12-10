import { ThemeButton, ThemeSwitch } from "@oncesaid/ui"
import { ThemeCard } from "../docs-site/components/theme-card"
import { useDocsThemeMode } from "./docs-theme"

export default function Demo() {
  const { mode, handleChange, theme } = useDocsThemeMode()

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeSwitch
          revealOnChange
          value={mode}
          onValueChange={handleChange}
        />
      </div>
      <p data-slot="log">
        模式：
        {mode === "system"
          ? `跟随系统（当前页面${theme === "dark" ? "深色" : "浅色"}）`
          : mode === "dark"
            ? "深色"
            : "浅色"}
        ，整个页面已同步切换
      </p>
      <ThemeCard appearance={theme}>
        <h3>项目设置</h3>
        <p>切换主题开关，整个页面（含顶栏开关）同步变化。</p>
        <ThemeButton>保存更改</ThemeButton>
      </ThemeCard>
    </div>
  )
}
