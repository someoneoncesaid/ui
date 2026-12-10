export type Project = {
  id: string
  name: string
  owner: string
  status: "Active" | "Review" | "Done"
  progress: number
  due: string
}

export const projects: Project[] = [
  { id: "p1", name: "Website redesign", owner: "Ada", status: "Active", progress: 72, due: "Dec 18" },
  { id: "p2", name: "Mobile app launch", owner: "Lin", status: "Review", progress: 45, due: "Jan 09" },
  { id: "p3", name: "Billing migration", owner: "Grace", status: "Done", progress: 100, due: "Nov 28" },
  { id: "p4", name: "", owner: "Unassigned", status: "Active", progress: 10, due: "Jan 21" },
  { id: "p5", name: "Search quality", owner: "Ada", status: "Active", progress: 58, due: "Dec 30" },
]
