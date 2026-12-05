"use client"

import { DemoFrame } from "./demo-frame"
import {
  Tabs,
  TabsList,
  TabsIndicator,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs"

function Example() {
  return (
    <Tabs defaultValue="account">
      <TabsList aria-label="Settings">
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="password">Password</TabsTab>
        <TabsIndicator />
      </TabsList>
      <div data-slot="tabs-panels">
        <TabsPanel value="account">
          Update your name, email address and profile photo. Your team sees
          changes right away.
        </TabsPanel>
        <TabsPanel value="password">
          Choose a new password for hollis@example.com. You stay signed in on
          this device.
        </TabsPanel>
      </div>
    </Tabs>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="tabs">
      <Example />
    </DemoFrame>
  )
}
