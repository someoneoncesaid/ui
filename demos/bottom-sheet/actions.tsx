import { BottomSheet, BottomSheetClose } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <BottomSheet
      trigger="Photo options"
      title="Beach.jpg"
      description="Taken today at 9:41."
      onOpenChange={(open, details) => {
        if (!open) {
          log(
            details.returnValue
              ? `Chose ${details.returnValue}`
              : `Closed (${details.reason})`
          )
        }
      }}
    >
      <div data-slot="stack">
        <BottomSheetClose value="share">Share</BottomSheetClose>
        <BottomSheetClose value="duplicate">Duplicate</BottomSheetClose>
        <BottomSheetClose value="delete">Delete</BottomSheetClose>
        <BottomSheetClose value="cancel">Cancel</BottomSheetClose>
      </div>
    </BottomSheet>
  )
}
