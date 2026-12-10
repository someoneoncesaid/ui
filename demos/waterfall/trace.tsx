import { Waterfall, type WaterfallData } from "@oncesaid/ui"

const trace: WaterfallData = [
  {
    value: "checkout",
    label: "POST /checkout",
    start: 0,
    duration: 920,
    children: [
      { value: "auth", label: "auth.verify", start: 12, duration: 64 },
      {
        value: "cart",
        label: "cart.load",
        start: 80,
        duration: 310,
        children: [
          {
            value: "cart-db",
            label: "db.query carts",
            start: 96,
            duration: 140,
          },
          {
            value: "prices",
            label: "pricing.quote",
            start: 240,
            duration: 136,
          },
        ],
      },
      {
        value: "payment",
        label: "payments.charge",
        start: 400,
        duration: 470,
        children: [
          { value: "fraud", label: "fraud.score", start: 410, duration: 120 },
          {
            value: "gateway",
            label: "gateway.capture",
            start: 540,
            duration: 310,
          },
        ],
      },
      { value: "email", label: "email.enqueue", start: 880, duration: 30 },
    ],
  },
]

const sizes: Record<string, string> = {
  checkout: "920 ms",
  auth: "64 ms",
  cart: "310 ms",
  "cart-db": "140 ms",
  prices: "136 ms",
  payment: "470 ms",
  fraud: "120 ms",
  gateway: "310 ms",
  email: "30 ms",
}

export default function Demo() {
  return (
    <Waterfall
      aria-label="Checkout trace"
      items={trace}
      sizes={sizes}
      defaultExpanded={["checkout", "cart", "payment"]}
      format={{
        style: "unit",
        unit: "millisecond",
        unitDisplay: "narrow",
      }}
    />
  )
}
