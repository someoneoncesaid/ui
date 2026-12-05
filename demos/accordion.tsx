"use client"

import { DemoFrame } from "./demo-frame"
import { Accordion } from "oncesaid-ui"

const items = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    content: [
      "We offer standard (5 to 7 days), express (2 to 3 days) and overnight shipping.",
      "Every order ships with tracking, and orders over $50 ship free.",
    ],
  },
  {
    value: "returns",
    title: "What is your return policy?",
    content: [
      "Return any unused item in its original packaging within 30 days. Refunds arrive within 5 to 7 business days.",
    ],
  },
  {
    value: "support",
    title: "How can I reach support?",
    content: [
      "Write to us by email or chat, or call us. We answer within 24 hours on business days.",
    ],
  },
]

function Example() {
  return (
    <Accordion
      defaultValue={["shipping"]}
      items={items.map((item) => ({
        value: item.value,
        title: item.title,
        content: (
          <div data-slot="accordion-copy">
            {item.content.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        ),
      }))}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="accordion">
      <Example />
    </DemoFrame>
  )
}
