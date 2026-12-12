import React, { useState } from "react"
import {
  ThemeButton,
  type ThemeAppearance,
  type ThemeButtonVariant,
  type ThemeTone,
  Checkbox,
  CheckboxIndicator,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  Switch,
  SwitchThumb,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@oncesaid/ui"
import { ThemeCard } from "../docs-site/components/theme-card"
import {
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Layers3,
  Moon,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react"
import "./styles"
import "./theme-preview.css"

const tones: Array<{
  value: ThemeTone
  label: string
  description: string
  swatch: string
}> = [
  {
    value: "white",
    label: "White",
    description: "默认石墨灰，适合大多数产品界面。",
    swatch: "#2563eb",
  },
  {
    value: "paper",
    label: "Paper",
    description: "更柔和的暖白底，保留清晰的操作层级。",
    swatch: "#1d4ed8",
  },
  {
    value: "ink",
    label: "Ink",
    description: "深色石墨 surface，配亮蓝强调。",
    swatch: "#60a5fa",
  },
  {
    value: "klein",
    label: "Klein",
    description: "纯白画布与克莱因蓝强调。",
    swatch: "#002fa7",
  },
  {
    value: "apple",
    label: "Apple",
    description: "受 iOS 26 Liquid Glass 启发：空气底色、墨色主操作与玻璃浮层。",
    swatch: "#111114",
  },
  {
    value: "field",
    label: "Field",
    description: "白与浅灰机身、黑色小屏与信号橙。",
    swatch: "#f05a24",
  },
  {
    value: "canvas",
    label: "Canvas",
    description: "受编辑器画布设计语言启发：灰绿纸面、发丝线数据表与橙色选中光标。",
    swatch: "#151515",
  },
  {
    value: "rednote",
    label: "RedNote",
    description: "受小红书 RedNote 设计语言启发：雪白墙面、生活红只点在主操作、小圆角无阴影。",
    swatch: "#e6193c",
  },
  {
    value: "jike",
    label: "Jike",
    description: "受即刻设计语言启发：白底灰带、品牌黄只作底色与荧光笔、黄上写黑字。",
    swatch: "#ffe411",
  },
  {
    value: "xiaoyuzhou",
    label: "Xiaoyuzhou",
    description: "受小宇宙设计语言启发：浅蓝纸底、纯白单集纸面、唯一实心播放蓝与双色声波。",
    swatch: "#0773a8",
  },
  {
    value: "cherry",
    label: "Cherry",
    description: "受暖纸笔记设计语言启发：暖纸底、石墨字、樱桃红只给选中字形与光标、发丝线无阴影。",
    swatch: "#dd4c4f",
  },
  {
    value: "board",
    label: "Board",
    description: "受协作画布设计语言启发：白画布点阵灰底、蓝选框标记选择、黑胶囊主按钮、五色只落在光标与名牌上。",
    swatch: "#0d99ff",
  },
  {
    value: "native",
    label: "Native",
    description: "受系统原生设计语言启发：暖白画布配天光雾、磨砂玻璃面板、琥珀只作当前标记、发光胶囊主按钮。",
    swatch: "#f2c97a",
  },
]

const usageSnippet = `<ThemeRoot tone="white" appearance="dark">
  <ThemeButton variant="primary">保存更改</ThemeButton>
</ThemeRoot>`

function PreviewButton({
  variant = "primary",
  children,
  ...props
}: React.ComponentProps<typeof ThemeButton> & {
  variant?: ThemeButtonVariant
}) {
  return (
    <ThemeButton variant={variant} {...props}>
      {children}
    </ThemeButton>
  )
}

export default function Demo() {
  const [tone, setTone] = useState<ThemeTone>("white")
  const [appearance, setAppearance] = useState<ThemeAppearance>("light")
  const [projectName, setProjectName] = useState("Atlas Workspace")
  const [environment, setEnvironment] = useState("production")
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  const currentTone = tones.find((item) => item.value === tone) ?? tones[0]

  const chooseTone = (nextTone: ThemeTone) => {
    setTone(nextTone)
    setAppearance(nextTone === "ink" ? "dark" : "light")
    setSaved(false)
  }

  const toggleAppearance = () => {
    if (appearance === "dark" && tone === "ink") {
      setTone("white")
      setAppearance("light")
      return
    }

    setAppearance((current) => (current === "dark" ? "light" : "dark"))
  }

  const copyUsage = async () => {
    try {
      await navigator.clipboard.writeText(usageSnippet)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="theme-showcase">
      <header className="showcase-header">
        <div className="brand-mark" aria-hidden="true">
          O
        </div>
        <div className="showcase-title">
          <p className="showcase-eyebrow">ONCESAID UI / COMPONENT SYSTEM</p>
          <h1>
            Oncesaid <span>/</span> UI
          </h1>
          <p className="showcase-intro">
            为专业产品界面准备的组件包：中性灰阶、清晰状态与统一动效。
          </p>
        </div>
        <div className="header-fact">
          <span className="header-fact__dot" aria-hidden="true" />
          <div>
            <strong>{tones.length} tones</strong>
            <span>React 19 ready</span>
          </div>
        </div>
      </header>

      <section className="showcase-controls" aria-label="主题预览控制">
        <div className="tone-selector" role="group" aria-label="主题色调">
          {tones.map((item) => (
            <button
              key={item.value}
              type="button"
              className="tone-choice"
              data-tone={item.value}
              aria-pressed={tone === item.value}
              onClick={() => chooseTone(item.value)}
            >
              <span className="tone-choice__dot" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="appearance-toggle"
          aria-pressed={appearance === "dark"}
          onClick={toggleAppearance}
        >
          {appearance === "dark" ? (
            <Moon size={16} aria-hidden="true" />
          ) : (
            <Sun size={16} aria-hidden="true" />
          )}
          深色预览
          <span className="appearance-toggle__track" aria-hidden="true">
            <span />
          </span>
        </button>
      </section>

      <ThemeCard
        tone={tone}
        appearance={appearance}
        className="live-preview"
        data-example="theme/live"
        aria-label={`${currentTone.label} 组件主题预览`}
      >
        <div className="preview-chrome">
          <div className="preview-breadcrumb">
            <Layers3 size={16} aria-hidden="true" />
            <span>工作区</span>
            <span aria-hidden="true">/</span>
            <strong>项目设置</strong>
          </div>
          <div className="preview-user">
            <span className="preview-avatar" aria-hidden="true">
              ZY
            </span>
            <span>Zhiyuan</span>
          </div>
        </div>

        <div className="preview-body">
          <section className="preview-panel" aria-labelledby="project-settings-title">
            <div className="panel-heading">
              <div className="panel-icon" aria-hidden="true">
                <Settings2 size={18} />
              </div>
              <div>
                <p className="panel-kicker">PROJECT CONFIGURATION</p>
                <h2 id="project-settings-title">项目设置</h2>
                <p>更新项目信息，并选择部署环境。</p>
              </div>
            </div>

            <div className="preview-form">
              <div className="field-row">
                <Field>
                  <FieldLabel>项目名称</FieldLabel>
                  <Input
                    value={projectName}
                    onValueChange={(value) => {
                      setProjectName(value)
                      setSaved(false)
                    }}
                  />
                  <FieldDescription>显示在工作区与部署记录中。</FieldDescription>
                </Field>

                <Field>
                  <FieldLabel>部署环境</FieldLabel>
                  <Select
                    items={[
                      { value: "production", label: "生产环境" },
                      { value: "preview", label: "预览环境" },
                      { value: "development", label: "开发环境" },
                    ]}
                    value={environment}
                    onValueChange={(value) => {
                      if (value) setEnvironment(value)
                      setSaved(false)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                      <ChevronDown aria-hidden="true" />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        { value: "production", label: "生产环境" },
                        { value: "preview", label: "预览环境" },
                        { value: "development", label: "开发环境" },
                      ].map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                          <SelectItemIndicator>
                            <Check aria-hidden="true" />
                          </SelectItemIndicator>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>决定构建产物发布到哪里。</FieldDescription>
                </Field>
              </div>

              <div className="preview-options">
                <label className="preview-check">
                  <Checkbox defaultChecked>
                    <CheckboxIndicator>
                      <Check aria-hidden="true" />
                    </CheckboxIndicator>
                  </Checkbox>
                  启用自动部署
                </label>
                <span className="preview-badge">推荐</span>
              </div>

              <div className="preview-actions">
                <PreviewButton
                  variant="primary"
                  onClick={() => setSaved(true)}
                  disabled={saved || !projectName.trim()}
                >
                  {saved ? (
                    <CheckCircle2 size={16} aria-hidden="true" />
                  ) : (
                    <Check size={16} aria-hidden="true" />
                  )}
                  {saved ? "已保存" : "保存更改"}
                </PreviewButton>
                <PreviewButton
                  variant="ghost"
                  onClick={() => {
                    setProjectName("Atlas Workspace")
                    setEnvironment("production")
                    setSaved(false)
                  }}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  重置
                </PreviewButton>
                <span className="save-status" aria-live="polite">
                  {saved ? "更改已应用到当前预览" : "所有更改仅在本地演示"}
                </span>
              </div>
            </div>
          </section>

          <aside className="preview-side" aria-label="主题状态与偏好">
            <section className="side-card" aria-labelledby="theme-token-title">
              <div className="side-card__heading">
                <div>
                  <p className="panel-kicker">LIVE TOKENS</p>
                  <h3 id="theme-token-title">{currentTone.label}</h3>
                </div>
                <span className="live-dot">Live</span>
              </div>
              <div className="token-swatches" aria-label="主题色板">
                <span className="token-swatch token-swatch--bg" title="Background" />
                <span className="token-swatch token-swatch--surface" title="Surface" />
                <span className="token-swatch token-swatch--ink" title="Foreground" />
                <span className="token-swatch token-swatch--accent" title="Accent" />
                <span className="token-swatch token-swatch--tint" title="Accent tint" />
              </div>
              <dl className="token-list">
                <div>
                  <dt>Accent</dt>
                  <dd>{currentTone.swatch}</dd>
                </div>
                <div>
                  <dt>Radius</dt>
                  <dd>8 / 12 px</dd>
                </div>
                <div>
                  <dt>Focus</dt>
                  <dd>3 px ring</dd>
                </div>
              </dl>
              <PreviewButton variant="secondary" size="sm" onClick={copyUsage}>
                {copied ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                {copied ? "已复制用法" : "复制用法"}
              </PreviewButton>
            </section>

            <section className="side-card" aria-labelledby="preferences-title">
              <div className="side-card__heading">
                <div>
                  <p className="panel-kicker">PREFERENCES</p>
                  <h3 id="preferences-title">通知与安全</h3>
                </div>
              </div>
              <Tabs defaultValue="notifications">
                <TabsList aria-label="偏好设置分类">
                  <TabsTab value="notifications">
                    <Bell size={14} aria-hidden="true" />
                    通知
                  </TabsTab>
                  <TabsTab value="security">
                    <ShieldCheck size={14} aria-hidden="true" />
                    安全
                  </TabsTab>
                </TabsList>
                <TabsPanel value="notifications">
                  <div className="settings-list">
                    <Field>
                      <div data-slot="stack">
                        <FieldLabel>产品更新</FieldLabel>
                        <FieldDescription>接收新组件与主题发布通知。</FieldDescription>
                      </div>
                      <Switch defaultChecked>
                        <SwitchThumb />
                      </Switch>
                    </Field>
                    <Field>
                      <div data-slot="stack">
                        <FieldLabel>每周摘要</FieldLabel>
                        <FieldDescription>每周一汇总工作区活动。</FieldDescription>
                      </div>
                      <Switch>
                        <SwitchThumb />
                      </Switch>
                    </Field>
                  </div>
                </TabsPanel>
                <TabsPanel value="security">
                  <div className="security-note">
                    <ShieldCheck size={20} aria-hidden="true" />
                    <div>
                      <strong>双重验证</strong>
                      <p>为工作区成员增加一层登录保护。</p>
                    </div>
                  </div>
                </TabsPanel>
              </Tabs>
            </section>

            <Dialog>
              <DialogTrigger data-variant="secondary" data-size="sm">
                <Code2 size={14} aria-hidden="true" />
                查看实现
              </DialogTrigger>
              <DialogBackdrop />
              <DialogContent>
                <div data-slot="stack">
                  <DialogTitle>主题实现</DialogTitle>
                  <DialogDescription>
                    使用 ThemeRoot 提供主题 token，内部组件继承颜色、圆角与状态样式。
                  </DialogDescription>
                </div>
                <pre className="usage-code">{usageSnippet}</pre>
                <div data-slot="row">
                  <DialogClose>关闭</DialogClose>
                  <DialogClose data-variant="solid" onClick={copyUsage}>
                    {copied ? "已复制" : "复制代码"}
                  </DialogClose>
                </div>
                <DialogClose aria-label="关闭对话框">
                  <X size={16} aria-hidden="true" />
                </DialogClose>
              </DialogContent>
            </Dialog>
          </aside>
        </div>
      </ThemeCard>

      <section className="tone-library" aria-labelledby="tone-library-title">
        <div className="section-heading">
          <div>
            <p className="showcase-eyebrow">TONE LIBRARY</p>
            <h2 id="tone-library-title">{tones.length} 种色调，一套规则</h2>
          </div>
          <p>每种色调共享相同的尺寸、圆角、焦点与禁用状态。</p>
        </div>

        <div className="tone-grid">
          {tones.map((item) => (
            <ThemeCard
              key={item.value}
              tone={item.value}
              className="tone-card"
              aria-label={`${item.label} 色调`}
            >
              <div className="tone-card__top">
                <span className="tone-card__swatch" aria-hidden="true" />
                <code>{item.value}</code>
              </div>
              <h3>{item.label}</h3>
              <p>{item.description}</p>
              <div className="tone-card__actions">
                <ThemeButton variant="primary" size="sm">
                  主要操作
                </ThemeButton>
                <ThemeButton variant="ghost" size="sm">
                  次要
                </ThemeButton>
              </div>
            </ThemeCard>
          ))}
        </div>
      </section>

      <footer className="showcase-footer">
        <span>Oncesaid UI · Component System</span>
        <a href="/components/button">
          查看组件文档
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </footer>
    </main>
  )
}
