import { useState } from "react"
import {
  SegmentedControl,
  ThemeSwitch,
  type ThemeSwitchVariant,
} from "@oncesaid/ui"
import { useDocsThemeMode } from "./docs-theme"

const variants: { value: ThemeSwitchVariant; label: string; hint: string }[] = [
  { value: "reveal", label: "Reveal", hint: "从按钮中心圆形扩散" },
  { value: "eclipse", label: "Eclipse", hint: "新外观如日食般横扫过页" },
  { value: "split", label: "Split", hint: "从中央细缝向两侧展开" },
  { value: "rise", label: "Rise", hint: "自底部升起就位" },
]

export default function Demo() {
  const { mode, handleChange } = useDocsThemeMode()
  const [variant, setVariant] = useState<ThemeSwitchVariant>("reveal")
  const active = variants.find((item) => item.value === variant) ?? variants[0]

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <SegmentedControl
          aria-label="过渡变体"
          value={variant}
          onValueChange={(next) => {
            if (next) setVariant(next as ThemeSwitchVariant)
          }}
          options={variants.map(({ value, label }) => ({
            value,
            label,
          }))}
        />
        <ThemeSwitch
          variant={variant}
          revealOnChange
          value={mode}
          onValueChange={handleChange}
          aria-label="主题切换"
        />
      </div>
      <p>
        {active.label} — {active.hint}；切换档位后整个页面按该变体过渡
      </p>
    </div>
  )
}
