import { Label, Switch } from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="row">
      <Switch id="product-updates" />
      <Label htmlFor="product-updates">发送产品更新邮件</Label>
    </div>
  )
}
