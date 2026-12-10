import { ThemeSwitch } from "@oncesaid/ui"
import { useDocsThemeMode } from "./docs-theme"

export default function Demo() {
  const { mode, handleChange } = useDocsThemeMode()

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeSwitch
          showLabels={false}
          revealOnChange
          value={mode}
          onValueChange={handleChange}
          aria-label="外观"
        />
      </div>
      <p data-slot="log">当前：{mode}（已应用到整个页面）</p>
    </div>
  )
}
