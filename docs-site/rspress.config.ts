import * as path from "node:path";
import { defineConfig } from "@rspress/core";
import { demoPlugin } from "oncesaid-ui-rspress-plugin";

export default defineConfig({
  root: path.join(__dirname, "docs"),
  lang: "zh",
  title: "Oncesaid UI",
  description: "基于 ui-sdk React 的组件包文档。",
  icon: "/logo.svg",
  globalStyles: path.join(__dirname, "styles/index.css"),
  plugins: [
    demoPlugin({
      docsDir: path.join(__dirname, "docs"),
      demosDir: path.join(__dirname, "../demos"),
      outFile: path.join(
        __dirname,
        ".rspress-plugin/demo-manifest.generated.ts"
      ),
      frame: path.join(__dirname, "../demos/demo-shell.tsx"),
      previewRoute: "/preview",
      brand: "Oncesaid UI",
      docsFallback: "/components/",
      labelOverrides: {
        "date-range-picker-unavailable": "Date Range Picker · 不可用日期",
        "otp-input": "OTP Input",
        "select-multiple": "Select · 多选",
      },
    }),
  ],
  builderConfig: {
    resolve: {
      alias: {
        "oncesaid-ui": path.join(__dirname, "../packages/ui/src/index.tsx"),
        "oncesaid-ui/components.css": path.join(
          __dirname,
          "../packages/ui/src/components.css"
        ),
        "oncesaid-ui/theme.css": path.join(
          __dirname,
          "../packages/ui/src/theme.css"
        ),
      },
      dedupe: ["react", "react-dom"],
    },
  },
});
