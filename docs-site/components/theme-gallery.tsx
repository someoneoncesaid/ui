import { useEffect, useRef, useState } from "react";
import { withBase } from "@rspress/core/runtime";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@oncesaid/ui";
import type { ThemeAppearance, ThemeTone } from "@oncesaid/ui";
import { Monitor, Moon, Sun } from "lucide-react";
import { ProjectSettingsPreview } from "../../demos/project-settings-preview";
import { ThemeCard } from "./theme-card";
import "./theme-gallery.css";

const swatches = [
  ["画布", "--tile-bg"],
  ["表面", "--tile-surface"],
  ["正文", "--tile-ink"],
  ["强调", "--tile-accent"],
  ["淡强调", "--tile-accent-tint"],
];

const appearances = [
  { value: undefined, label: "默认", icon: Monitor },
  { value: "light", label: "浅色", icon: Sun },
  { value: "dark", label: "深色", icon: Moon },
] as const;

function ThemeDetails({
  tone,
  appearance,
}: {
  tone: ThemeTone;
  appearance?: ThemeAppearance;
}) {
  const [tab, setTab] = useState("colors");
  const palette = useRef<HTMLUListElement>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [design, setDesign] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("");
  const designUrl = withBase(`/design/${tone}.md`);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    function readColors() {
      const element = palette.current;
      if (!element) return;
      const style = getComputedStyle(element);
      setColors(
        swatches.map(([, token]) => style.getPropertyValue(token).trim()),
      );
    }
    readColors();
    preference.addEventListener("change", readColors);
    return () => preference.removeEventListener("change", readColors);
  }, [appearance, tab]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDesign() {
      try {
        const response = await fetch(designUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("Unable to load theme design");
        const markdown = await response.text();
        if (!controller.signal.aborted) setDesign(markdown);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void loadDesign();
    return () => controller.abort();
  }, [designUrl]);

  async function copyColor(color: string) {
    try {
      await navigator.clipboard.writeText(color);
      setStatus(`已复制 ${color}`);
    } catch {
      setStatus("无法访问剪贴板，请手动复制色值。");
    }
  }

  return (
    <Tabs value={tab} onValueChange={setTab} className="theme-gallery__details">
      <TabsList
        className="theme-gallery__appearances theme-gallery__tabs"
        aria-label="主题详情"
      >
        <TabsTab value="colors">色值</TabsTab>
        <TabsTab value="design">DESIGN.md</TabsTab>
      </TabsList>
      <TabsPanel value="colors">
        <ul
          ref={palette}
          className="theme-gallery__values"
          data-sink-theme=""
          data-tone={tone}
          data-appearance={appearance}
        >
          {swatches.map(([name, token], index) => (
            <li key={token}>
              <button
                type="button"
                disabled={!colors[index]}
                onClick={() => void copyColor(colors[index])}
                title="复制色值"
              >
                <span
                  className="theme-gallery__chip"
                  style={{ backgroundColor: `var(${token})` }}
                />
                <span>{name}</span>
                <code>{colors[index]}</code>
              </button>
            </li>
          ))}
        </ul>
        <div className="theme-gallery__status" role="status">
          {status}
        </div>
      </TabsPanel>
      <TabsPanel value="design" className="theme-gallery__document">
        <div className="theme-gallery__source">
          <a href={designUrl}>打开原文</a>
        </div>
        {design !== undefined ? (
          <pre tabIndex={0} aria-label="DESIGN.md 原文">
            {design}
          </pre>
        ) : (
          <p role="status">
            {failed ? "设计文档加载失败。" : "正在加载设计文档…"}
          </p>
        )}
      </TabsPanel>
    </Tabs>
  );
}

function ThemeInspector({ tone }: { tone: ThemeTone }) {
  const [appearance, setAppearance] = useState<ThemeAppearance>();

  return (
    <div className="theme-gallery">
      <section className="theme-gallery__preview" aria-label="主题预览">
        <div className="theme-gallery__heading">
          <div
            className="theme-gallery__appearances"
            role="group"
            aria-label="预览外观"
          >
            {appearances.map(({ value, label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                aria-pressed={appearance === value}
                title={label}
                onClick={() => setAppearance(value)}
              >
                <Icon size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <ThemeCard
          tone={tone}
          appearance={appearance}
          className="theme-gallery__preview-scope"
        >
          <ProjectSettingsPreview
            tone={tone}
            description="在真实控件中查看当前主题的颜色、圆角和交互状态。"
          />
        </ThemeCard>
      </section>
      <ThemeDetails key={tone} tone={tone} appearance={appearance} />
    </div>
  );
}

export { ThemeInspector };
