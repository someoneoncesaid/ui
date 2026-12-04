"use client"

import { ThemeButton } from "vercel-ui-theme"
import { ArrowRight, Download, LoaderCircle, Plus, Trash2 } from "lucide-react"
import { DemoFrame } from "./demo-frame"

const variants = [
  { value: "primary", label: "主要操作" },
  { value: "secondary", label: "次要操作" },
  { value: "ghost", label: "轻量操作" },
  { value: "danger", label: "危险操作" },
] as const

const sizes = [
  { value: "sm", label: "小尺寸" },
  { value: "md", label: "默认尺寸" },
  { value: "lg", label: "大尺寸" },
] as const

function Example() {
  return (
    <div data-slot="button-examples">
      <section>
        <h3>变体</h3>
        <p>悬停或按住按钮查看反馈；使用 Tab 查看键盘焦点。</p>
        <div data-slot="row">
          {variants.map((variant) => (
            <ThemeButton key={variant.value} variant={variant.value}>
              {variant.label}
            </ThemeButton>
          ))}
        </div>
      </section>
      <section>
        <h3>尺寸</h3>
        <div data-slot="row">
          {sizes.map((size) => (
            <ThemeButton key={size.value} size={size.value}>
              {size.label}
            </ThemeButton>
          ))}
        </div>
      </section>
      <section>
        <h3>图标</h3>
        <div data-slot="row">
          <ThemeButton>
            <Plus aria-hidden="true" />
            新建项目
          </ThemeButton>
          <ThemeButton variant="secondary">
            下载文件
            <Download aria-hidden="true" />
          </ThemeButton>
          <ThemeButton variant="ghost" aria-label="添加项目" data-icon-only="">
            <Plus aria-hidden="true" />
          </ThemeButton>
          <ThemeButton variant="danger" aria-label="删除项目" data-icon-only="">
            <Trash2 aria-hidden="true" />
          </ThemeButton>
        </div>
      </section>
      <section>
        <h3>禁用</h3>
        <div data-slot="row">
          {variants.map((variant) => (
            <ThemeButton key={variant.value} variant={variant.value} disabled>
              {variant.label}
            </ThemeButton>
          ))}
        </div>
        <p>下面的按钮保持禁用，但可用 Tab 聚焦，方便查看不可用的操作。</p>
        <div data-slot="row">
          <ThemeButton disabled focusableWhenDisabled>
            暂无操作权限
          </ThemeButton>
        </div>
      </section>
      <section>
        <h3>异步加载</h3>
        <p>点击后等待 1.5 秒，期间保持焦点并阻止重复操作。</p>
        <div data-slot="row">
          {variants.map((variant) => (
            <ThemeButton
              key={variant.value}
              variant={variant.value}
              pendingAnnouncement="正在保存，请稍候"
              onClick={() => new Promise((resolve) => setTimeout(resolve, 1500))}
            >
              <LoaderCircle data-slot="button-spinner" data-show="pending" aria-hidden="true" />
              <span data-show="idle">保存更改</span>
              <span data-show="pending">正在保存</span>
            </ThemeButton>
          ))}
        </div>
      </section>
      <section>
        <h3>链接</h3>
        <div data-slot="row">
          <ThemeButton variant="secondary" render={<a href="/components/input" />}>
            查看 Input
            <ArrowRight aria-hidden="true" />
          </ThemeButton>
        </div>
      </section>
    </div>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="button">
      <Example />
    </DemoFrame>
  )
}
