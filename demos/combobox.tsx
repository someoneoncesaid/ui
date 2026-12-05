"use client"

import { DemoFrame } from "./demo-frame"
import { Combobox } from "oncesaid-ui"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "solidstart", label: "SolidStart" },
  { value: "qwik", label: "Qwik City" },
]

function Example() {
  return (
    <Combobox
      label="Framework"
      placeholder="Select a framework"
      items={frameworks}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="combobox">
      <Example />
    </DemoFrame>
  )
}
