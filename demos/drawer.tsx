import { DemoFrame } from "./demo-frame"
import { Drawer, DrawerClose, Input } from "oncesaid-ui"

function Example() {
  return (
    <Drawer
      trigger="Open Drawer"
      title="Edit profile"
      description="Update your profile details. Save your changes when you're done."
      footer={
        <>
          <DrawerClose>Cancel</DrawerClose>
          <DrawerClose data-variant="solid" value="save">
            Save changes
          </DrawerClose>
        </>
      }
    >
      <Input label="Name" defaultValue="Alex Morgan" autoComplete="name" />
      <Input
        label="Username"
        defaultValue="alexmorgan"
        autoComplete="username"
      />
    </Drawer>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="drawer">
      <Example />
    </DemoFrame>
  )
}
