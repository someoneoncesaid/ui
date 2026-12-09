import { Separator } from "@oncesaid/ui"

export default function Demo() {
  return (
    <nav aria-label="法律信息" data-slot="row">
      <a href="#">隐私政策</a>
      <Separator orientation="vertical" />
      <a href="#">服务条款</a>
      <Separator orientation="vertical" />
      <a href="#">Cookie 设置</a>
    </nav>
  )
}
