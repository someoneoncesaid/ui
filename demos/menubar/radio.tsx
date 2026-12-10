import { useState } from "react"
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Menubar,
} from "@oncesaid/ui"

const profiles = [
  { value: "hollis", label: "Hollis" },
  { value: "ines", label: "Inès" },
  { value: "kofi", label: "Kofi" },
]

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

export default function Demo() {
  const [theme, setTheme] = useState("system")

  return (
    <div data-slot="stack">
      <Menubar>
        <Menu>
          <MenuTrigger>Profiles</MenuTrigger>
          <MenuContent>
            <MenuRadioGroup defaultValue="ines">
              {profiles.map((profile) => (
                <MenuRadioItem key={profile.value} value={profile.value}>
                  <MenuItemIndicator />
                  {profile.label}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger>Theme</MenuTrigger>
          <MenuContent>
            <MenuRadioGroup value={theme} onValueChange={setTheme}>
              {themes.map((option) => (
                <MenuRadioItem key={option.value} value={option.value}>
                  <MenuItemIndicator />
                  {option.label}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      </Menubar>
      <output data-slot="output">Theme: {theme}</output>
    </div>
  )
}
