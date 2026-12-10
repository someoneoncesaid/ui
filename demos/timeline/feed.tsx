import { Timeline } from "@oncesaid/ui"

const updates = [
  {
    title: "Shipped the new onboarding flow",
    dateTime: "2026-11-10",
    time: "Nov 10",
    description: "Ada",
  },
  {
    title: "Fixed the flaky upload test",
    dateTime: "2026-11-10",
    time: "Nov 10",
    description: "Grace",
  },
  {
    title: "Moved the docs to the new theme",
    dateTime: "2026-11-09",
    time: "Nov 9",
    description: "Linus",
  },
  {
    title: "Wrote the launch checklist",
    dateTime: "2026-11-09",
    time: "Nov 9",
    description: "Margaret",
  },
  {
    title: "Cut search latency in half",
    dateTime: "2026-11-08",
    time: "Nov 8",
    description: "Ada",
  },
  {
    title: "Added keyboard shortcuts to the editor",
    dateTime: "2026-11-07",
    time: "Nov 7",
    description: "Grace",
  },
  {
    title: "Cleaned up the old billing code",
    dateTime: "2026-11-06",
    time: "Nov 6",
    description: "Linus",
  },
  {
    title: "Ran the accessibility review",
    dateTime: "2026-11-05",
    time: "Nov 5",
    description: "Margaret",
  },
]

export default function Demo() {
  return <Timeline aria-label="Activity feed" items={updates} />
}
