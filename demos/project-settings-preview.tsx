import { useEffect, useState } from "react"
import {
  Checkbox,
  CheckboxIndicator,
  Field,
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
  ThemeButton,
  type ThemeTone,
} from "@oncesaid/ui"
import { Check, ChevronDown, RotateCcw } from "lucide-react"
import "./project-settings-preview.css"

const environmentOptions = [
  { value: "production", label: "生产环境" },
  { value: "preview", label: "预览环境" },
  { value: "development", label: "开发环境" },
]

function ProjectSettingsPreview({
  tone,
  description = "当前 token 在真实控件中的呈现。切换色调与外观，下方的色板与状态会同步更新。",
}: {
  tone: ThemeTone
  description?: string
}) {
  const [projectName, setProjectName] = useState("Atlas Workspace")
  const [environment, setEnvironment] = useState("production")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setSaved(false)
  }, [tone])

  const resetPreview = () => {
    setProjectName("Atlas Workspace")
    setEnvironment("production")
    setSaved(false)
  }

  return (
    <div className="dt-preview-fit">
      <section className="dt-preview" aria-label="实时预览">
        <div className="dt-preview__intro">
          <p className="dt-eyebrow">LIVE PREVIEW</p>
          <h3>项目设置</h3>
          <p>{description}</p>
          <div className="dt-preview__chips" aria-hidden="true">
            <span className="dt-chip-token">--radius-control</span>
            <span className="dt-chip-token">--control-height</span>
            <span className="dt-chip-token">--tile-accent</span>
          </div>
        </div>

        <div className="dt-preview__form">
          <Field>
            <FieldLabel>项目名称</FieldLabel>
            <Input
              value={projectName}
              onValueChange={(value) => {
                setProjectName(value)
                setSaved(false)
              }}
            />
          </Field>

          <Select
            label="部署环境"
            items={environmentOptions}
            value={environment}
            onValueChange={(value) => {
              if (value) {
                setEnvironment(value)
                setSaved(false)
              }
            }}
          >
            <SelectTrigger>
              <SelectValue />
              <ChevronDown aria-hidden="true" />
            </SelectTrigger>
            <SelectContent>
              {environmentOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                  <SelectItemIndicator>
                    <Check aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="dt-preview__row">
            <label className="dt-preview__check">
              <Checkbox defaultChecked>
                <CheckboxIndicator>
                  <Check aria-hidden="true" />
                </CheckboxIndicator>
              </Checkbox>
              启用自动部署
            </label>
            <span className="dt-preview__badge">推荐</span>
          </div>

          <div className="dt-preview__row">
            <span className="dt-preview__switch">
              <strong>每周摘要</strong>
              <span>每周一汇总工作区活动</span>
            </span>
            <Switch defaultChecked aria-label="每周摘要">
              <SwitchThumb />
            </Switch>
          </div>
        </div>

        <div className="dt-preview__actions">
          <ThemeButton
            variant="primary"
            size="sm"
            onClick={() => setSaved(true)}
            disabled={saved || !projectName.trim()}
          >
            <Check size={14} aria-hidden="true" />
            {saved ? "已保存" : "保存更改"}
          </ThemeButton>
          <ThemeButton variant="secondary" size="sm" onClick={resetPreview}>
            <RotateCcw size={14} aria-hidden="true" />
            重置
          </ThemeButton>
          <span className="dt-preview__note" aria-live="polite">
            {saved ? "更改已应用到当前预览" : "所有更改仅在本地演示"}
          </span>
        </div>
      </section>
    </div>
  )
}

export { ProjectSettingsPreview }
