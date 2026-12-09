import { Separator, ThemeButton } from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <ThemeButton>使用通行密钥登录</ThemeButton>
      <div data-slot="row">
        <Separator decorative />
        <span>或</span>
        <Separator decorative />
      </div>
      <ThemeButton variant="secondary">通过邮件发送链接</ThemeButton>
    </div>
  )
}
