import { HoverCard } from "@oncesaid/ui"

export default function Demo() {
  return (
    <HoverCard
      trigger="@hollis"
      href="https://example.com/people/hollis"
      content={
        <div data-slot="hover-card-profile">
          <div data-slot="hover-card-profile-head">
            <span data-slot="initials" aria-hidden="true">
              HG
            </span>
            <div data-slot="hover-card-identity">
              <p>Hollis Grant</p>
              <p>Design engineer</p>
            </div>
          </div>
          <p>Works on the payments team. Writes about forms and motion.</p>
          <p data-slot="hint">Joined March 2021</p>
        </div>
      }
    />
  )
}
