import { Listbox } from "@oncesaid/ui"
import { useLog } from "../log"

const toppings = [
  { value: "basil", label: "Basil" },
  { value: "cheese", label: "Extra cheese" },
  { value: "mushroom", label: "Mushroom" },
  { value: "olive", label: "Olive" },
  { value: "onion", label: "Onion" },
  { value: "pepper", label: "Pepper" },
]

export default function Demo() {
  const log = useLog()

  return (
    <div data-slot="stack">
      <Listbox
        label="Toppings"
        multiple
        name="toppings"
        form="pizza-order"
        required
        defaultValue={["cheese"]}
        options={toppings}
      />
      <form
        id="pizza-order"
        data-slot="row"
        onSubmit={(event) => {
          event.preventDefault()
          log(
            `Ordered ${new FormData(event.currentTarget).getAll("toppings").join(", ")}`
          )
        }}
      >
        <button type="reset">Reset</button>
        <button data-variant="solid">Order</button>
      </form>
    </div>
  )
}
