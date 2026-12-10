import { useEffect, useState } from "react"
import {
  ThemeButton,
  ThemeSwitch,
  type ThemeSwitchValue,
  type ThemeSwitchVariant,
} from "@oncesaid/ui"
import { ThemeCard } from "../docs-site/components/theme-card"

const variants: { value: ThemeSwitchVariant; label: string; hint: string }[] = [
  { value: "reveal", label: "Reveal 扩散", hint: "从按钮中心圆形扩散" },
  { value: "eclipse", label: "Eclipse 横扫", hint: "新外观如日食般横扫过页" },
  { value: "split", label: "Split 中缝", hint: "从中央细缝向两侧展开" },
  { value: "rise", label: "Rise 上升", hint: "自底部升起就位" },
]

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
  const [mode, setMode] = useState<ThemeSwitchValue>("light")
  const systemDark = useSystemDark()
  const resolved =
    mode === "system" ? (systemDark ? "dark" : "light") : mode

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
            onValueChange={setMode}
            aria-label={variant.label}
          />
        </div>
      ))}
      <ThemeCard appearance={resolved}>
        <h3>项目设置</h3>
        <p>点击任意一行的档位，下方预览按该行变体过渡。</p>
        <ThemeButton>保存更改</ThemeButton>
      </ThemeCard>
    </div>
  )
}
