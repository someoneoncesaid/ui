import { defineConfig } from "dumi"

export default defineConfig({
  themeConfig: { name: "Vercel UI Theme" },
  alias: {
    "vercel-ui-theme/components.css": require.resolve("./src/components.css"),
    "vercel-ui-theme": require.resolve("./src/index.tsx"),
  },
  outputPath: "docs-dist",
})
