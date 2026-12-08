import { Autocomplete } from "@oncesaid/ui"

const fruits = [
  "Apple",
  "Apricot",
  "Avocado",
  "Banana",
  "Blackberry",
  "Blueberry",
  "Cherry",
  "Grape",
  "Lemon",
  "Mango",
  "Orange",
  "Peach",
  "Pear",
  "Pineapple",
  "Strawberry"
]

export default function Demo() {
  return (
    <Autocomplete
      label="Favorite fruit"
      placeholder="e.g. Mango"
      items={fruits.map((fruit) => ({
        value: fruit,
        label: fruit,
        disabled: fruit === "Avocado"
      }))}
    />
  )
}
