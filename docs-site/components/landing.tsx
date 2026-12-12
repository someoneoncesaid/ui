import { flushSync } from "react-dom"
import { useContext, useEffect, useRef, useState } from "react"
import { ThemeContext } from "@rspress/core/runtime"
import { Link } from "@rspress/core/theme"
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Pause,
  Play,
  PanelsTopLeft,
  SwatchBook,
} from "lucide-react"
import {
  Button,
  Calendar,
  Checkbox,
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  Input,
  NumberInput,
  OTPInput,
  Textarea,
  Progress,
  RadioGroup,
  Search,
  TimePicker,
  Rating,
  SegmentedControl,
  Select,
  Slider,
  Switch,
} from "@oncesaid/ui"
import { ThemeCard } from "./theme-card"
import { useSiteTone } from "./site-tone"
import "./landing.css"

const sections = [
  {
    icon: Blocks,
    title: "组件总览",
    href: "/components/",
    text: "试用 50 多个组件，查看用法、代码和 API。",
  },
  {
    icon: SwatchBook,
    title: "设计规范",
    href: "/design/",
    text: "了解六种主题色调，以及控件的尺寸、焦点和动效规范。",
  },
  {
    icon: PanelsTopLeft,
    title: "中后台演示",
    href: "/admin",
    text: "在项目工作台体验搜索筛选、批量编辑和 CSV 导出。",
  },
]

function ProjectButtons() {
  const [status, setStatus] = useState("")
  return (
    <>
      <Button onClick={() => setStatus("项目已创建")}>创建项目</Button>
      <Button variant="secondary" onClick={() => setStatus("草稿已保存")}>
        保存草稿
      </Button>
      <span role="status">{status || "仅作演示"}</span>
    </>
  )
}

const columns = [
  [
    {
      slug: "number-input",
      title: "数值输入",
      preview: <NumberInput label="数量" defaultValue={24} />,
    },
    {
      slug: "calendar",
      title: "日历",
      preview: (
        <Calendar
          defaultValue="2026-12-09"
          defaultMonth="2026-12"
          locale="zh-CN"
          weekdayFormat="narrow"
        />
      ),
    },
    {
      slug: "progress",
      title: "进度",
      dark: true,
      preview: (
        <>
          <strong>官网改版</strong>
          <Progress label="设计稿" value={90} />
          <Progress label="组件开发" value={67} />
          <Progress label="体验验收" value={32} />
        </>
      ),
    },
    {
      slug: "rating",
      title: "评分",
      preview: <Rating label="使用体验" defaultValue={4} />,
    },
    {
      slug: "textarea",
      title: "文本域",
      preview: <Textarea label="备注" placeholder="输入项目说明" rows={4} />,
    },
    {
      slug: "search",
      title: "搜索",
      preview: <Search label="搜索项目" placeholder="输入关键词" />,
    },
  ],
  [
    {
      slug: "segmented-control",
      title: "分段选择",
      preview: (
        <SegmentedControl
          defaultValue="周"
          options={["日", "周", "月", "年"].map((value) => ({
            value,
            label: value,
          }))}
        />
      ),
    },
    {
      slug: "color-picker",
      title: "颜色选择",
      preview: (
        <ColorPicker aria-label="主题色" defaultValue="#315deb">
          <ColorPickerArea>
            <ColorPickerAreaThumb />
          </ColorPickerArea>
          <ColorPickerSlider channel="hue">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
        </ColorPicker>
      ),
    },
    {
      slug: "checkbox",
      title: "复选框",
      preview: (
        <>
          <strong>任务清单</strong>
          <Checkbox label="同步设计规范" defaultChecked />
          <Checkbox label="更新组件文档" defaultChecked />
          <Checkbox label="发布预览版本" />
        </>
      ),
    },
    {
      slug: "slider",
      title: "滑块",
      preview: (
        <div className="os-levels">
          {[35, 64, 92, 48, 74, 30].map((value) => (
            <Slider
              key={value}
              aria-label={`音量 ${value}`}
              orientation="vertical"
              defaultValue={value}
            />
          ))}
        </div>
      ),
    },
    {
      slug: "otp-input",
      title: "验证码",
      preview: <OTPInput label="验证码" />,
    },
    {
      slug: "time-picker",
      title: "时间选择",
      preview: <TimePicker label="会议时间" defaultValue="09:30" />,
    },
  ],
  [
    {
      slug: "input",
      title: "输入框",
      preview: <Input label="项目名称" defaultValue="Oncesaid UI" />,
    },
    {
      slug: "switch",
      title: "开关",
      dark: true,
      preview: (
        <>
          <strong>通知设置</strong>
          <Switch label="桌面通知" defaultChecked />
          <Switch label="邮件摘要" />
          <Switch label="提及我的" defaultChecked />
        </>
      ),
    },
    {
      slug: "radio",
      title: "单选框",
      preview: (
        <RadioGroup
          label="配送方式"
          defaultValue="standard"
          options={[
            {
              value: "standard",
              label: "普通配送",
              description: "预计 3 至 5 天送达",
            },
            {
              value: "express",
              label: "快速配送",
              description: "预计次日送达",
            },
          ]}
        />
      ),
    },
    {
      slug: "button",
      title: "按钮",
      preview: <ProjectButtons />,
    },
    {
      slug: "select",
      title: "下拉选择",
      preview: (
        <Select
          label="项目权限"
          defaultValue="edit"
          options={[
            { value: "edit", label: "可编辑" },
            { value: "read", label: "仅查看" },
          ]}
        />
      ),
    },
    {
      slug: "slider",
      title: "滑块",
      preview: <Slider label="音量" defaultValue={72} showValue />,
    },
  ],
]

function WallColumn({
  items,
  speed,
}: {
  items: (typeof columns)[number]
  speed: number
}) {
  const { theme } = useContext(ThemeContext)
  const tone = useSiteTone()
  const track = useRef<HTMLDivElement>(null)
  const [cards, setCards] = useState(items)

  useEffect(() => {
    const node = track.current!
    const viewport = node.parentElement!
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    let offset = 0
    let last = performance.now()
    let frame = 0

    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const elapsed = Math.min(now - last, 64)
      last = now
      if (
        !node.offsetWidth ||
        reduced.matches ||
        viewport.closest("[data-paused=true]") ||
        viewport.matches(":hover, :focus-within, :active") ||
        viewport.closest(".os-wall:active")
      )
        return

      offset += viewport.scrollTop + (elapsed * speed) / 1000
      if (viewport.scrollTop) viewport.scrollTop = 0
      const step =
        node.children[1].getBoundingClientRect().top -
        node.children[0].getBoundingClientRect().top
      if (offset >= step) {
        offset -= step
        flushSync(() => setCards(([first, ...rest]) => [...rest, first]))
      }
      node.style.transform = `translateY(-${offset}px)`
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [speed])

  return (
    <div className="os-column">
      <div ref={track}>
        {cards.map(({ slug, title, preview, dark }) => (
          <div className="os-tile" key={slug}>
            <ThemeCard tone={tone} appearance={dark ? "dark" : theme}>
              {preview}
            </ThemeCard>
            <Link href={`/components/${slug}`} aria-label={`${title}文档`}>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}

function ComponentWall() {
  const [paused, setPaused] = useState(false)
  const label = paused ? "继续滚动" : "暂停滚动"
  return (
    <section className="os-showcase" aria-label="组件预览" data-paused={paused}>
      <button
        className="os-motion"
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
      <div className="os-wall">
        {columns.map((items, index) => (
          <WallColumn
            key={items[0].slug}
            items={items}
            speed={[9, 12, 10][index]}
          />
        ))}
      </div>
    </section>
  )
}

export function Landing() {
  return (
    <main className="os-home">
      <section className="os-hero">
        <div>
          <h1>@oncesaid/ui</h1>
          <h2>为中后台打造的 React 组件库</h2>
          <p>
            从表单控件到项目工作台，共用一套主题和交互规范。基于
            ui-sdk，内置键盘导航与焦点管理。
          </p>
          <div className="os-actions">
            <Link href="/components/">
              浏览组件 <ArrowRight size={17} />
            </Link>
            <Link href="/admin">
              中后台演示 <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <ComponentWall />
      </section>
      <nav aria-label="文档入口" className="os-links">
        {sections.map(({ icon: Icon, title, href, text }) => (
          <Link key={href} href={href}>
            <Icon size={25} strokeWidth={1.6} />
            <strong>
              {title}
              <ArrowUpRight size={18} />
            </strong>
            <p>{text}</p>
          </Link>
        ))}
      </nav>
    </main>
  )
}
