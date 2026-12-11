import { Layout as OriginalLayout } from "@rspress/core/theme-original";

export * from "@rspress/core/theme-original";

import "./index.css";
import { SiteThemeSwitch } from "./components/SiteThemeSwitch";
import { SiteToneSwitch } from "./components/SiteToneSwitch";

export function Layout() {
  return (
    <OriginalLayout
      afterRightNavItems={
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <SiteToneSwitch />
          <SiteThemeSwitch />
        </span>
      }
    />
  );
}
