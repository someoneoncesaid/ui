import { useState } from "react"
import { ThemeSwitch, type ThemeSwitchValue } from "@oncesaid/ui"

export default function Demo() {
  const [mode, setMode] = useState<ThemeSwitchValue>("system")

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeSwitch
          showLabels={false}
          value={mode}
          onValueChange={setMode}
          aria-label="外观"
        />
      </div>
      <p data-slot="log">当前：{mode}</p>
    </div>
  )
}
