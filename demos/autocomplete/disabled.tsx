import { Autocomplete } from "@oncesaid/ui"

const cities = ["Amsterdam", "Berlin", "Lisbon", "Paris", "Tokyo"]

export default function Demo() {
  return (
    <Autocomplete
      label="City"
      placeholder="Select a city"
      items={cities.map((city) => ({ value: city, label: city }))}
      disabled
    />
  )
}
