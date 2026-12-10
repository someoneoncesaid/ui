import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@oncesaid/ui"

const sides = ["top", "right", "bottom", "left"] as const

export default function Demo() {
  return (
    <div data-slot="row">
      {sides.map((side) => (
        <HoverCard key={side}>
          <HoverCardTrigger>{side}</HoverCardTrigger>
          <HoverCardContent side={side} align="center">
            <div data-slot="stack">
              <strong>Hollis Grant</strong>
              <span data-slot="hint">Design engineer</span>
              <p>Works on the payments team. Writes about forms and motion.</p>
            </div>
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  )
}
