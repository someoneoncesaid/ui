import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@oncesaid/ui"
import { Check, ChevronDown, X } from "lucide-react"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "solidstart", label: "SolidStart" },
  { value: "qwik", label: "Qwik City" },
]

const frameworkLabel = (value: string) =>
  frameworks.find((framework) => framework.value === value)?.label ?? value

export default function Demo() {
  return (
    <Combobox
      multiple
      defaultValue={["next", "astro"]}
      itemToLabel={frameworkLabel}
    >
      <div data-slot="stack">
        <ComboboxLabel>Frameworks</ComboboxLabel>
        <div data-slot="row">
          <ComboboxChips>
            <ComboboxValue>
              {(state) =>
                (state.value as string[]).map((value, index) => (
                  <ComboboxChip key={value} value={value}>
                    {state.labels[index]}
                    <ComboboxChipRemove
                      aria-label={`Remove ${state.labels[index]}`}
                    >
                      <X aria-hidden="true" />
                    </ComboboxChipRemove>
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxInput placeholder="Add a framework…" />
          </ComboboxChips>
          <ComboboxTrigger aria-label="Show frameworks">
            <ChevronDown aria-hidden="true" />
          </ComboboxTrigger>
        </div>
      </div>
      <ComboboxContent>
        <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
        <ComboboxList>
          {(state) =>
            (state.items as { value: string; label: string }[]).map((item) => (
              <ComboboxItem key={item.value} value={item.value}>
                {item.label}
                <ComboboxItemIndicator>
                  <Check aria-hidden="true" />
                </ComboboxItemIndicator>
              </ComboboxItem>
            ))
          }
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
