import {
  Drawer,
  DrawerClose,
  DrawerHandle,
} from "@oncesaid/ui"

const paragraphs = [
  "The drawer rises from any edge, rests on snap points and follows your finger with the same spring as a system sheet.",
  "Snap points take fractions of the screen, pixels, rem, percentages or the content's own size.",
  "Dragging a list scrolls it until it reaches the top, and then the same gesture moves the drawer.",
  "With reduced motion, drawers fade in and out instead of sliding.",
  "The on-screen keyboard pushes the drawer up, and the focused field scrolls into view inside it.",
  "Drawers opened from inside each other stack, and the one beneath steps back while the new one rises.",
]

export default function Demo() {
  return (
    <Drawer
      trigger="Scrollable content"
      title="Release notes"
      description="Everything new in the drawer."
      footer={<DrawerClose data-variant="solid">Got it</DrawerClose>}
    >
      <DrawerHandle aria-hidden />
      <div data-slot="scroll">
        {[...paragraphs, ...paragraphs].map((paragraph, index) => (
          <p data-slot="hint" key={index}>
            {paragraph}
          </p>
        ))}
      </div>
    </Drawer>
  )
}
