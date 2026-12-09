import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

const fruits = [
  "Apple",
  "Apricot",
  "Avocado",
  "Banana",
  "Blackberry",
  "Cherry",
  "Grape",
  "Lemon",
  "Mango",
  "Orange",
  "Peach",
  "Pear",
  "Strawberry",
]

export default function Demo() {
  const log = useLog()

  return (
    <form
      id="fruit-order"
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        const data = [...new FormData(event.currentTarget)].map(
          ([name, value]) => `${name}=${value}`
        )
        log(`Submitted ${data.join("&")}`)
      }}
    >
      <Field>
        <FieldLabel>Fruit</FieldLabel>
        <Autocomplete
          name="fruit"
          form="fruit-order"
          required
          defaultValue="Apple"
        >
          <AutocompleteInput />
          <AutocompleteContent>
            <AutocompleteEmpty>No fruits found.</AutocompleteEmpty>
            <AutocompleteList>
              {fruits.map((fruit) => (
                <AutocompleteItem key={fruit} value={fruit}>
                  {fruit}
                </AutocompleteItem>
              ))}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
        <FieldDescription>Any fruit, listed or not.</FieldDescription>
        <FieldError />
      </Field>
      <div data-slot="row">
        <ThemeButton type="submit">Submit</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          Reset
        </ThemeButton>
      </div>
    </form>
  )
}
