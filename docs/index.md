# @oncesaid/ui

@oncesaid/ui 是一个基于 ui-sdk React 的组件包，每个组件都可以直接使用。默认 white 主题使用中性灰阶和明暗角色色；控件、弹层和内容容器的基础圆角分别为 18px、26px 和 34px。

`ThemeCard` 提供主题 token，支持 8 种 tone 与 `appearance="light" | "dark"`。`ThemeButton` 保留 ui-sdk 的键盘、pending 与禁用行为，并提供 primary、secondary、ghost、danger 四种变体和三档尺寸。

<code src="../demos/theme-demo.tsx"></code>

[打开中后台项目 Demo](/admin)

## 全部组件

- [Accordion](/components/accordion)
- [Alert Dialog](/components/alert-dialog)
- [Autocomplete](/components/autocomplete)
- [Avatar](/components/avatar)
- [Button](/components/button)
- [Calendar](/components/calendar)
- [Carousel](/components/carousel)
- [Checkbox](/components/checkbox)
- [Collapsible](/components/collapsible)
- [Color Picker](/components/color-picker)
- [Combobox](/components/combobox)
- [Command](/components/command)
- [Date Picker](/components/date-picker)
- [Date Range Picker](/components/date-range-picker)
- [Dialog](/components/dialog)
- [Bottom Sheet](/components/bottom-sheet)
- [Drawer](/components/drawer)
- [Field](/components/field)
- [File Input](/components/file-input)
- [Hover Card](/components/hover-card)
- [Image Cropper](/components/image-cropper)
- [Input](/components/input)
- [Label](/components/label)
- [Listbox](/components/listbox)
- [Menu](/components/menu)
- [Menubar](/components/menubar)
- [Meter](/components/meter)
- [Navigation Menu](/components/navigation-menu)
- [Number Input](/components/number-input)
- [OTP Input](/components/otp-input)
- [Pagination](/components/pagination)
- [Password Input](/components/password-input)
- [Popover](/components/popover)
- [Preferences](/components/preferences)
- [Progress](/components/progress)
- [Radio](/components/radio)
- [Rating](/components/rating)
- [Resizable](/components/resizable)
- [Scroll Area](/components/scroll-area)
- [Segmented Control](/components/segmented-control)
- [Select](/components/select)
- [Separator](/components/separator)
- [Slider](/components/slider)
- [Switch](/components/switch)
- [Tabs](/components/tabs)
- [Textarea](/components/textarea)
- [Time Picker](/components/time-picker)
- [Timeline](/components/timeline)
- [Toast](/components/toast)
- [Toggle](/components/toggle)
- [Token Input](/components/token-input)
- [Toolbar](/components/toolbar)
- [Tooltip](/components/tooltip)
- [Tree](/components/tree)
- [Trigger Menu](/components/trigger-menu)
- [Waterfall](/components/waterfall)

## 配色与扩展

`ThemeCard` 支持 white、paper、ink、blueprint、signal、sage、sky、butter。自定义控件可以读取最近一张卡片的 `--tile-bg`、`--tile-surface`、`--tile-ink`、`--tile-border`、`--tile-accent`、`--tile-accent-tint` 和 `--tile-accent-ink`。

`ThemeButton` 默认使用 `variant="primary"` 与 `size="md"`，也支持 secondary、ghost、danger 和 sm、lg。其他属性透传给 ui-sdk 的 Button。

```tsx | pure
import { ThemeCard, ThemeButton } from "@oncesaid/ui"

;<ThemeCard tone="white" appearance="dark">
  <ThemeButton variant="primary" size="md">
    保存更改
  </ThemeButton>
  <ThemeButton variant="ghost">取消</ThemeButton>
</ThemeCard>
```

完整设计规范见 [主题系统](/theme)。
