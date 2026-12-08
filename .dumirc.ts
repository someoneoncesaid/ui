import { defineConfig } from "dumi"

export default defineConfig({
  themeConfig: { name: "Oncesaid UI" },
  alias: {
    "@oncesaid/ui/components.css": require.resolve("./packages/ui/src/components.css"),
    "@oncesaid/ui/theme.css": require.resolve("./packages/ui/src/theme.css"),
    "@oncesaid/ui": require.resolve("./packages/ui/src/index.tsx"),
  },
  outputPath: "docs-dist",
})
