import { useState } from "react"
import { ThemeButton, Waterfall, type WaterfallData } from "@oncesaid/ui"

const trace: WaterfallData = [
  {
    value: "render",
    label: "render /dashboard",
    start: 0,
    duration: 1200,
    children: [
      { value: "session", label: "session", start: 20, duration: 80 },
      { value: "metrics", label: "metrics", start: 110, duration: 640 },
      { value: "alerts", label: "alerts", start: 110, duration: 260 },
      { value: "html", label: "stream html", start: 760, duration: 420 },
    ],
  },
]

const sizes: Record<string, string> = {
  render: "1,200 ms",
  session: "80 ms",
  metrics: "640 ms",
  alerts: "260 ms",
  html: "420 ms",
}

const full: [number, number] = [0, 1200]

function zoomed([start, end]: [number, number], factor: number) {
  const center = (start + end) / 2
  const half = Math.min(((end - start) * factor) / 2, full[1] / 2)
  const from = Math.min(Math.max(full[0], center - half), full[1] - half * 2)
  return [from, from + half * 2] as [number, number]
}

export default function Demo() {
  const [range, setRange] = useState(full)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setRange(zoomed(range, 0.5))}
        >
          Zoom in
        </ThemeButton>
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setRange(zoomed(range, 2))}
        >
          Zoom out
        </ThemeButton>
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setRange(full)}
        >
          Reset
        </ThemeButton>
      </div>
      <Waterfall
        aria-label="Dashboard render"
        items={trace}
        sizes={sizes}
        range={range}
        defaultExpanded={["render"]}
        defaultValue="metrics"
        format={{
          style: "unit",
          unit: "millisecond",
          unitDisplay: "narrow",
        }}
      />
    </div>
  )
}
