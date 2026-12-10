import { ScrollArea } from "@oncesaid/ui"

const notes = [
  {
    version: "v1.12.0",
    date: "Oct 28",
    text: "Scroll areas follow streamed content and stop when you scroll up.",
  },
  {
    version: "v1.11.2",
    date: "Oct 14",
    text: "Focus returns to the right trigger when a nested dialog closes.",
  },
  {
    version: "v1.11.1",
    date: "Oct 2",
    text: "Date pickers keep the selected month when the locale changes.",
  },
  {
    version: "v1.11.0",
    date: "Sep 23",
    text: "Menus open on Arrow Down and skip disabled items while typing.",
  },
  {
    version: "v1.10.3",
    date: "Sep 9",
    text: "Toasts pause their timers while the window is in the background.",
  },
  {
    version: "v1.10.2",
    date: "Aug 27",
    text: "Sliders snap to the nearest step when dragged past either end.",
  },
]

export default function Demo() {
  return (
    <ScrollArea viewportLabel="Release notes">
      {notes.map((note) => (
        <article key={note.version}>
          <h3>
            {note.version} <span data-slot="hint">{note.date}</span>
          </h3>
          <p>{note.text}</p>
        </article>
      ))}
    </ScrollArea>
  )
}
