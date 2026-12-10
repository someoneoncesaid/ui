import { ThemeButton, ThemeSwitch, type ThemeSwitchVariant } from "@oncesaid/ui"
import { ThemeCard } from "../docs-site/components/theme-card"
import { useDocsThemeMode } from "./docs-theme"

const variants: { value: ThemeSwitchVariant; label: string; hint: string }[] = [
  { value: "reveal", label: "Reveal 扩散", hint: "从按钮中心圆形扩散" },
  { value: "eclipse", label: "Eclipse 横扫", hint: "新外观如日食般横扫过页" },
  { value: "split", label: "Split 中缝", hint: "从中央细缝向两侧展开" },
  { value: "rise", label: "Rise 上升", hint: "自底部升起就位" },
]

export default function Demo() {
  const { mode, handleChange, theme } = useDocsThemeMode()

  return (
    <div data-slot="stack">
      {variants.map((variant) => (
        <div key={variant.value} data-slot="stack">
          <p data-slot="log">
            {variant.label} — {variant.hint}
          </p>
          <ThemeSwitch
            variant={variant.value}
            revealOnChange
            value={mode}
            onValueChange={handleChange}
            aria-label={variant.label}
          />
        </div>
      ))}
      <ThemeCard appearance={theme}>
        <h3>项目设置</h3>
        <p>点击任意一行的档位，整个页面按该行变体过渡。</p>
        <ThemeButton>保存更改</ThemeButton>
      </ThemeCard>
    </div>
  )
}
