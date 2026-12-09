import { Accordion } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Accordion
      data-size="lg"
      defaultValue={["delivery"]}
      items={[
        {
          value: "delivery",
          title: "When will my order arrive?",
          content: "Standard delivery usually takes five to seven business days.",
        },
        {
          value: "tracking",
          title: "How do I track my order?",
          content: "Use the tracking link in your shipping confirmation email.",
        },
      ]}
    />
  )
}
