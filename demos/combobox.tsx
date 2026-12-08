import { Combobox } from "@oncesaid/ui"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "solidstart", label: "SolidStart" },
  { value: "qwik", label: "Qwik City" },
]

export default function Demo() {
  return (
    <Combobox
      label="Framework"
      placeholder="Select a framework"
      items={frameworks}
    />
  )
}
