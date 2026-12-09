import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIndicator,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "@oncesaid/ui"
import { Check, ChevronDown } from "lucide-react"

const countries = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "at", label: "Austria" },
  { value: "be", label: "Belgium" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cn", label: "China" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "it", label: "Italy" },
  { value: "jp", label: "Japan" },
  { value: "nl", label: "Netherlands" },
  { value: "no", label: "Norway" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
]

const popularCountries = [
  {
    type: "group" as const,
    label: "Popular",
    items: [countries[5], countries[10], countries[13]],
  },
]

type Country = (typeof countries)[number]
type PopularGroup = (typeof popularCountries)[number]

function CountryItem({ country }: { country: Country }) {
  return (
    <SelectItem value={country.value} label={country.label}>
      {country.label}
      <SelectItemIndicator>
        <Check aria-hidden="true" />
      </SelectItemIndicator>
    </SelectItem>
  )
}

export default function Demo() {
  return (
    <Select
      label="Country"
      items={countries}
      emptyItems={popularCountries}
      placeholder="Select a country"
      filter="contains"
    >
      <SelectTrigger>
        <SelectValue />
        <ChevronDown aria-hidden="true" />
      </SelectTrigger>
      <SelectContent>
        <SelectInput
          aria-label="Search countries"
          placeholder="Search countries…"
        />
        <SelectEmpty>No countries found.</SelectEmpty>
        <SelectList>
          {(state) =>
            (state.items as (Country | PopularGroup)[]).map((entry) =>
              "items" in entry ? (
                <SelectGroup key={entry.label}>
                  <SelectGroupLabel>{entry.label}</SelectGroupLabel>
                  {entry.items.map((country) => (
                    <CountryItem key={country.value} country={country} />
                  ))}
                </SelectGroup>
              ) : (
                <CountryItem key={entry.value} country={entry} />
              )
            )
          }
        </SelectList>
      </SelectContent>
    </Select>
  )
}
