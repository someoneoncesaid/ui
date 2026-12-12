# Board 色调

`board` 是协作画布风色调：白画布 `#ffffff` 上铺 16px 点阵（点 `#d4d4d4`、直径 1.2px），白色画框靠浅浮影（`0 0.5px` 环 + `0 2px 8px` 8%）从点阵上抬起而不描边；黑字 `#000000` 配次字 `#5e5e5e`、发丝线 `#e6e6e6`，主强调即墨色（主按钮、滑块、进度、日历选中圆盘），主/次按钮呈 999px 胶囊且一屏只允许一个实心黑胶囊。蓝只作选中：纯选框蓝 `#0d99ff` 存于 `--tile-select` 仅作选框/锚点/尺寸标签等图形（配 `--tile-select-tint #e5f4ff` 选中行淡底、`--tile-measure #ff3737` 红测距线），带字选中填充加深一档为 `#0b76cc`（白字 4.7:1，勾选框、开关、分段当前项、按钮焦点环）；五色多人光标与名牌按红 `#ff3737`→橙 `#ff7237`→紫 `#874fff`→蓝 `#00b6ff`→绿 `#24cb71` 排名顺序上色（红/紫配白字，橙/蓝/绿配黑字），产品图标块与便利贴的浅底/饱和色组合见表现层 `--board-tile-*` 变量，颜色只落在小点上、永不五色大面积并置。控件边框用 `#767676` 持 3:1 以上可感知边缘（发丝线原值 `#e6e6e6` 不足）；弱字 `#9a9a9a` 只作框名/标签等装饰元信息。圆角 Row 6 / Control 8 / Popup 16 / Surface 16px（分段轨道 8、选中白块 6，便利贴 4 只在应用组合层）。深色为炭黑画布 `#1f1f1f`：画框抬为 `#282828`、主胶囊转纸白配黑字、点阵转 `#4a4a4a`、纯选框蓝直接作选中填充配黑字。表现层集中在 `packages/ui/src/styles/theme-board.css`，只借设计语言，不出现任何商标、Logo 或原业务素材。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#ffffff` | `#1f1f1f` |
| `--tile-surface` | `#ffffff` | `#282828` |
| `--tile-surface-raised` | `#ffffff` | `#303030` |
| `--tile-surface-2` | `#f5f5f5` | `#242424` |
| `--tile-ink` | `#000000` | `#f5f5f5` |
| `--tile-ink-2` | `#5e5e5e` | `#a8a8a8` |
| `--tile-ink-3` | `#9a9a9a` | `#8a8a8a` |
| `--tile-border` | `#e6e6e6` | `#3d3d3d` |
| `--tile-control-border` | `#767676` | `#8a8a8a` |
| `--tile-border-strong` | `#595959` | `#a8a8a8` |
| `--tile-button-border` | `#e6e6e6` | `#3d3d3d` |
| `--tile-rule` | `#e6e6e6` | `#333333` |
| `--tile-accent` | `#000000` | `#ffffff` |
| `--tile-accent-hover` | `#000000` | `#ffffff` |
| `--tile-accent-tint` | `#e5f4ff` | `rgb(13 153 255 / 0.18)` |
| `--tile-accent-ink` | `#ffffff` | `#000000` |
| `--tile-danger` | `#b42318` | `#ff8a75` |
| `--tile-danger-tint` | `#fdecea` | `rgb(255 138 117 / 0.14)` |
| `--tile-success` | `#117a3d` | `#4cc38a` |
| `--tile-warning` | `#8a5a00` | `#f5c344` |
| `--tile-overlay` | `rgb(0 0 0 / 32%)` | `rgb(0 0 0 / 56%)` |
| `--tile-control-fill` | `#000000` | `#ffffff` |
| `--tile-selection-fill` | `#0b76cc` | `#0d99ff` |
| `--tile-selection-glyph` | `#ffffff` | `#000000` |
| `--tile-select` | `#0d99ff` | `#0d99ff` |
| `--tile-select-tint` | `#e5f4ff` | `rgb(13 153 255 / 0.18)` |
| `--tile-dot` | `#d4d4d4` | `#4a4a4a` |
| `--tile-measure` | `#ff3737` | `#ff3737` |
| `--tile-control-track` | `#e6e6e6` | `#3d3d3d` |
| `--tile-control-track-hover` | `#d4d4d4` | `#4d4d4d` |
| `--tile-control-thumb` | `#ffffff` | `#ffffff` |
| `--tile-control-thumb-on` | `#ffffff` | `#1f1f1f` |
| `--radius-row` | `6px` | — |
| `--radius-control` | `8px` | — |
| `--radius-popup` | `16px` | — |
| `--radius-surface` | `16px` | — |
| `--ui-radius` | `8px` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-board.css`；跨色调契约见根目录 `DESIGN.md`。
