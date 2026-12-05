"use client"

import {
  ButtonGroup,
  ThemeButton,
} from "oncesaid-ui"
import { Copy, Download, Share2 } from "lucide-react"
import { DemoFrame } from "./demo-frame"

function Example() {
  return (
    <div data-slot="button-examples">
      <section>
        <h3>横向分组</h3>
        <ButtonGroup aria-label="文档操作">
          <ThemeButton variant="secondary">编辑</ThemeButton>
          <ThemeButton variant="secondary">复制</ThemeButton>
          <ThemeButton variant="secondary">归档</ThemeButton>
        </ButtonGroup>
      </section>
      <section>
        <h3>主要操作</h3>
        <ButtonGroup aria-label="保存操作">
          <ThemeButton>保存更改</ThemeButton>
          <ThemeButton>预览</ThemeButton>
        </ButtonGroup>
      </section>
      <section>
        <h3>图标按钮</h3>
        <ButtonGroup aria-label="文件操作">
          <ThemeButton variant="secondary" aria-label="复制文件" data-icon-only="">
            <Copy aria-hidden="true" />
          </ThemeButton>
          <ThemeButton variant="secondary" aria-label="下载文件" data-icon-only="">
            <Download aria-hidden="true" />
          </ThemeButton>
          <ThemeButton variant="secondary" aria-label="分享文件" data-icon-only="">
            <Share2 aria-hidden="true" />
          </ThemeButton>
        </ButtonGroup>
      </section>
      <section>
        <h3>小尺寸与禁用状态</h3>
        <ButtonGroup aria-label="历史记录">
          <ThemeButton size="sm" variant="secondary">撤销</ThemeButton>
          <ThemeButton size="sm" variant="secondary" disabled>重做</ThemeButton>
        </ButtonGroup>
      </section>
      <section>
        <h3>纵向分组</h3>
        <ButtonGroup aria-label="项目操作" orientation="vertical">
          <ThemeButton variant="secondary">查看详情</ThemeButton>
          <ThemeButton variant="secondary">复制链接</ThemeButton>
          <ThemeButton variant="danger">删除项目</ThemeButton>
        </ButtonGroup>
      </section>
    </div>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="button-group">
      <Example />
    </DemoFrame>
  )
}
