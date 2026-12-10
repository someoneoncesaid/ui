import {
  Drawer,
  DrawerClose,
  DrawerHandle,
  Field,
  FieldLabel,
  Input,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Drawer
      trigger="Account"
      title="Account"
      description="Manage how you sign in."
      footer={<DrawerClose data-variant="solid">Done</DrawerClose>}
    >
      <DrawerHandle aria-hidden />
      <dl>
        <div data-slot="row">
          <dt>Email</dt>
          <dd>hollis@example.com</dd>
        </div>
        <div data-slot="row">
          <dt>Password</dt>
          <dd>Changed 3 months ago</dd>
        </div>
        <div data-slot="row">
          <dt>Two-factor</dt>
          <dd>On</dd>
        </div>
      </dl>
      <Drawer
        trigger="Change password"
        title="Change password"
        description="Use at least 12 characters."
        footer={
          <DrawerClose data-variant="solid">Update</DrawerClose>
        }
      >
        <DrawerHandle aria-hidden />
        <Field>
          <FieldLabel>New password</FieldLabel>
          <Input type="password" />
        </Field>
      </Drawer>
    </Drawer>
  )
}
