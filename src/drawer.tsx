"use client"

import { DemoFrame } from "./demo-frame"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import { XIcon } from "lucide-react"

function Example() {
  return (
    <Drawer side="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent>
        <div data-slot="drawer-header">
          <div data-slot="stack">
            <DrawerTitle>Edit profile</DrawerTitle>
            <DrawerDescription>
              Update your profile details. Save your changes when you're done.
            </DrawerDescription>
          </div>
          <DrawerClose aria-label="Close drawer">
            <XIcon aria-hidden="true" />
          </DrawerClose>
        </div>
        <div data-slot="drawer-body">
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input defaultValue="Alex Morgan" autoComplete="name" />
          </Field>
          <Field>
            <FieldLabel>Username</FieldLabel>
            <Input defaultValue="alexmorgan" autoComplete="username" />
          </Field>
        </div>
        <div data-slot="drawer-footer">
          <DrawerClose>Cancel</DrawerClose>
          <DrawerClose data-variant="solid" value="save">
            Save changes
          </DrawerClose>
        </div>
      </DrawerContent>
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
