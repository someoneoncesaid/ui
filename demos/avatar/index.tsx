import { Avatar } from "@oncesaid/ui"

const person = {
  name: "shadcn",
  src: "https://github.com/shadcn.png"
}

export default function Demo() {
  return (
    <div data-slot="row">
      <Avatar
        src={person.src}
        alt={`${person.name}, online`}
        fallback={<span aria-label={`${person.name}, online`}>CN</span>}
        data-status="online"
      />
    </div>
  )
}
