import { ThemeSwitch } from "@oncesaid/ui"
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
    </div>
  )
}
