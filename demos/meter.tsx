import { useId, useState } from "react"
import { Button, Meter, MeterLabel, MeterTrack, MeterValue } from "@oncesaid/ui"

const categories = [
  { label: "Documents", amount: 32 },
  { label: "Images", amount: 24 },
  { label: "Other files", amount: 12 }
]

const limit = 100

export default function Demo() {
  const breakdownId = useId()
  const [extra, setExtra] = useState(false)
  const [backup, setBackup] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const active = hovered ?? focused ?? pinned
  const highlight = (label: string) =>
    active ? (active === label ? "on" : "off") : undefined
  const amounts = categories.map((category, index) => ({
    ...category,
    amount:
      category.amount +
      (extra && index === 1 ? 26 : 0) +
      (backup && index === 2 ? 24 : 0)
  }))
  const used = amounts.reduce((total, category) => total + category.amount, 0)

  const over = used > limit
  const capacity = Math.max(limit, used)
  const remaining = {
    label: over ? "Over limit" : "Free space",
    amount: Math.abs(limit - used)
  }
  const breakdown = [...amounts, remaining]
  const segments = over ? amounts : breakdown

  return (
    <div data-slot="stack">
      <Meter label="Storage used" value={68} />
      <Meter
        value={Math.min(used, limit)}
        max={limit}
        getValueLabel={() =>
          `${used} GB of ${limit} GB used${over ? `, ${used - limit} GB over limit` : ""}`
        }
        aria-describedby={breakdownId}
      >
        <MeterLabel>Workspace storage</MeterLabel>
        <MeterValue
          data-meter-readout=""
          data-near-limit={!over && used >= limit * 0.9 ? "" : undefined}
          data-over-limit={over ? "" : undefined}
        >
          {over
            ? "Over limit"
            : used >= limit * 0.9
              ? "Near limit"
              : "Within limit"}
        </MeterValue>
        <span data-slot="meter-total">
          {used} GB <small>of {limit} GB used</small>
        </span>
        <MeterTrack
          data-meter-segments=""
          aria-hidden="true"
          onPointerLeave={() => setHovered(null)}
        >
          {segments.map(({ label, amount }) => (
            <span
              key={label}
              data-slot="meter-segment"
              data-free={label === "Free space" ? "" : undefined}
              data-highlight={highlight(label)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setHovered(label)
              }}
              style={{ width: `${(amount / capacity) * 100}%` }}
            />
          ))}
          <span
            data-slot="meter-overage"
            data-highlight={highlight("Over limit")}
            onPointerEnter={(event) => {
              if (over && event.pointerType !== "touch")
                setHovered("Over limit")
            }}
            style={{
              width: `${over ? ((used - limit) / capacity) * 100 : 0}%`
            }}
          />
        </MeterTrack>
      </Meter>
      <ul
        id={breakdownId}
        data-slot="meter-legend"
        aria-label="Storage breakdown"
      >
        {breakdown.map(({ label, amount }) => (
          <li key={label}>
            <button
              type="button"
              aria-pressed={pinned === label}
              data-highlight={highlight(label)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setHovered(label)
              }}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setFocused(label)}
              onBlur={() => setFocused(null)}
              onClick={() =>
                setPinned((current) => (current === label ? null : label))
              }
            >
              {label}
              <span>{amount} GB</span>
            </button>
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        aria-pressed={extra}
        onClick={() => setExtra((value) => !value)}
      >
        Include archived images
      </Button>
      <Button
        variant="secondary"
        aria-pressed={backup}
        onClick={() => setBackup((value) => !value)}
      >
        Include backups
      </Button>
    </div>
  )
}
