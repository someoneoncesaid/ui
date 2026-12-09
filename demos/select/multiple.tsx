import { Select } from "@oncesaid/ui"

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "pt", label: "Portuguese" },
  { value: "es", label: "Spanish" },
]

export default function Demo() {
  return (
    <Select
      multiple
      label="Languages"
      options={languages}
      defaultValue={["en", "ja"]}
      placeholder="Select languages"
    />
  )
}
