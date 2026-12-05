import { defineConfig } from "dumi"

export default defineConfig({
  themeConfig: { name: "Oncesaid UI" },
  alias: {
    "oncesaid-ui/components.css": require.resolve("./src/components.css"),
    "oncesaid-ui": require.resolve("./src/index.tsx"),
  },
  outputPath: "docs-dist",
})
