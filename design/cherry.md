# Cherry 色调

`cherry` 是暖纸笔记风色调：暖纸底 `#fcfbf8`、纯白纸面、石墨字 `#444444`（绝不用纯黑）、发丝线 `#e7e4df` 分隔、无阴影无渐变不画卡片，层次靠字重与留白；樱桃红只给可点/选中字形与光标——原色 `#dd4c4f` 存于 `--tile-cherry` / `--tile-selection-fill`（勾选方框、单选点、页签 2px tick、表格选中行左缘、输入光标），带字强调色加深一档为 `#c93a3e`（悬停 `#b03336`，白字 5.0:1）；次级字由铅笔灰加深为暖灰 `#6e6a62` 持 4.5:1，原铅笔 `#888888` 只作三级元信息；应用可直接读 `--tile-shelf` / `--tile-hair` / `--tile-faint` 与石墨侧栏四件套 `--tile-sidebar*`；圆角 6/8/10/10px，字体栈以 Clarity City / Avenir Next 开头、数字走 `tabular-nums` 不用等宽体。深色为暖炭底 `#222326`、石墨侧栏色作抬升面、纸白作墨，樱桃红不变。表现层集中在 `packages/ui/src/styles/theme-cherry.css`。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#fcfbf8` | `#222326` |
| `--tile-surface` | `#ffffff` | `#2b2d31` |
| `--tile-surface-raised` | `#ffffff` | `#34373d` |
| `--tile-surface-2` | `#f4f2ee` | `#3a3d43` |
| `--tile-ink` | `#444444` | `#ece9e2` |
| `--tile-ink-2` | `#6e6a62` | `#b5b1a8` |
| `--tile-ink-3` | `#888888` | `#8d9097` |
| `--tile-border` | `#e7e4df` | `#3a3d43` |
| `--tile-control-border` | `#8b867f` | `#8a8e96` |
| `--tile-border-strong` | `#76736c` | `#9a9ea6` |
| `--tile-button-border` | `#e7e4df` | `#3a3d43` |
| `--tile-rule` | `#e7e4df` | `#33353b` |
| `--tile-accent` | `#c93a3e` | `#c93a3e` |
| `--tile-accent-hover` | `#b03336` | `#b03336` |
| `--tile-accent-tint` | `#f8e9e7` | `rgb(221 76 79 / 18%)` |
| `--tile-accent-ink` | `#ffffff` | `#ffffff` |
| `--tile-danger` | `#b42318` | `#f08a70` |
| `--tile-danger-tint` | `#f9e8e4` | `rgb(240 138 112 / 14%)` |
| `--tile-success` | `#2e6b5c` | `#8fc1b2` |
| `--tile-warning` | `#7c6200` | `#d8be5a` |
| `--tile-overlay` | `rgb(68 68 68 / 32%)` | `rgb(0 0 0 / 56%)` |
| `--tile-control-fill` | `#444444` | `#ece9e2` |
| `--tile-selection-fill` | `#dd4c4f` | `#dd4c4f` |
| `--tile-selection-glyph` | `#ffffff` | `#ffffff` |
| `--tile-control-track` | `#ddd8cc` | `#3a3d43` |
| `--tile-control-track-hover` | `#cfc8b8` | `#4a4d55` |
| `--tile-control-thumb` | `#ffffff` | `#ece9e2` |
| `--tile-control-thumb-on` | `#ffffff` | `#222326` |
| `--tile-paper` | `#fcfbf8` | `#222326` |
| `--tile-shelf` | `#f4f2ee` | `#3a3d43` |
| `--tile-hair` | `#e7e4df` | `#3f4249` |
| `--tile-graphite` | `#444444` | `#ece9e2` |
| `--tile-pencil` | `#888888` | `#b5b1a8` |
| `--tile-faint` | `#bdbab4` | `#8d9097` |
| `--tile-cherry` | `#dd4c4f` | `#dd4c4f` |
| `--tile-cherry-wash` | `rgb(221 76 79 / 12%)` | `rgb(221 76 79 / 18%)` |
| `--tile-sidebar` | `#2b2d31` | `#2b2d31` |
| `--tile-sidebar-ink` | `#e6e6e6` | `#e6e6e6` |
| `--tile-sidebar-dim` | `#8d9097` | `#8d9097` |
| `--tile-sidebar-sel` | `#3a3d43` | `#3a3d43` |
| `--radius-row` | `6px` | — |
| `--radius-control` | `8px` | — |
| `--radius-popup` | `10px` | — |
| `--radius-surface` | `10px` | — |
| `--ui-radius` | `8px` | — |
| `--tile-font-mono` | `"Roboto Mono", "SF Mono", Menlo, monospace` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-cherry.css`；跨色调契约见根目录 `DESIGN.md`。
