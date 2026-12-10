import { Layout as OriginalLayout } from "@rspress/core/theme-original";

export * from "@rspress/core/theme-original";

import "./index.css";
import { SiteThemeSwitch } from "./components/SiteThemeSwitch";

export function Layout() {
  return <OriginalLayout afterRightNavItems={<SiteThemeSwitch />} />;
}
