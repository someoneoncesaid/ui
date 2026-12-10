import {
  BottomSheet,
  BottomSheetHandle,
} from "@oncesaid/ui"

const places = [
  { name: "Blue Bottle Coffee", detail: "Coffee · 0.2 mi" },
  { name: "Tartine Bakery", detail: "Bakery · 0.4 mi" },
  { name: "Dolores Park", detail: "Park · 0.5 mi" },
  { name: "Mission Dolores", detail: "Landmark · 0.6 mi" },
  { name: "Ritual Coffee Roasters", detail: "Coffee · 0.7 mi" },
  { name: "Bi-Rite Creamery", detail: "Ice cream · 0.7 mi" },
  { name: "Alamo Square", detail: "Park · 1.1 mi" },
  { name: "The Castro Theatre", detail: "Cinema · 1.2 mi" },
]

export default function Demo() {
  return (
    <BottomSheet
      trigger="Find a place"
      title="Places nearby"
      description="Drag the drawer, or press the handle, to see more."
      snapPoints={[0.25, 0.5, 1]}
      defaultSnapPoint={0.5}
      expandOnScroll
    >
      <BottomSheetHandle aria-label="Resize" />
      <div data-slot="scroll">
        <ul data-slot="list">
          {places.map((place) => (
            <li key={place.name}>
              <div>{place.name}</div>
              <div data-slot="hint">{place.detail}</div>
            </li>
          ))}
        </ul>
      </div>
    </BottomSheet>
  )
}
