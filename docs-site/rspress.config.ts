import * as path from "node:path";
import { defineConfig } from "@rspress/core";

export default defineConfig({
  root: path.join(__dirname, "docs"),
  lang: "zh",
  title: "Oncesaid UI",
  description: "基于 ui-sdk React 的组件包文档。",
  icon: "/logo.svg",
  globalStyles: path.join(__dirname, "styles/index.css"),
  builderConfig: {
    resolve: {
      alias: {
        "oncesaid-ui": path.join(__dirname, "../src/index.tsx"),
      },
      dedupe: ["react", "react-dom"],
    },
  },
});
