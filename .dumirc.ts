import { defineConfig } from "dumi"

export default defineConfig({
  themeConfig: { name: "Vercel UI Theme" },
  alias: { "vercel-ui-theme": require.resolve("./src/index.tsx") },
  outputPath: "docs-dist",
})
