# Canvas 色调

`canvas` 是编辑器画布风色调：灰绿纸面、面板 `#f7f8f4`、发丝线分隔、无投影，墨色主操作，橙 `#e8765e` 只作选中光标（选中行左缘、页签下划线；选中填充加深为 `#b44e33` 以满足对比度），圆角 4/6/10/10px，表现层集中在 `packages/ui/src/styles/theme-canvas.css`。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#e9ebdf` | `#21231d` |
| `--tile-surface` | `#f7f8f4` | `#2a2c23` |
| `--tile-surface-raised` | `#f7f8f4` | `#31332a` |
| `--tile-surface-2` | `#dfe0d3` | `#3c3e33` |
| `--tile-ink` | `#151515` | `#e9ebdf` |
| `--tile-ink-2` | `#5f605a` | `#b9bba9` |
| `--tile-ink-3` | `#83847b` | `#8e9082` |
| `--tile-border` | `#c9cac0` | `#45473b` |
| `--tile-control-border` | `#8b867f` | `#8b8f7e` |
| `--tile-border-strong` | `#76736c` | `#a3a694` |
| `--tile-button-border` | `#c9cac0` | `#45473b` |
| `--tile-rule` | `#d0d1c6` | `rgb(233 235 223 / 0.12)` |
| `--tile-accent` | `#151515` | `#e9ebdf` |
| `--tile-accent-hover` | `#000000` | `#ffffff` |
| `--tile-accent-tint` | `rgb(21 21 21 / 0.08)` | `rgb(233 235 223 / 0.12)` |
| `--tile-accent-ink` | `#f7f8f4` | `#151515` |
| `--tile-danger` | `#a83226` | `#f08a70` |
| `--tile-danger-tint` | `rgb(168 50 38 / 0.1)` | `rgb(240 138 112 / 0.14)` |
| `--tile-success` | `#2e6b5c` | `#8fc1b2` |
| `--tile-warning` | `#7c6200` | `#d8be5a` |
| `--tile-overlay` | `rgb(21 21 21 / 0.32)` | `rgb(10 11 8 / 0.55)` |
| `--tile-control-fill` | `#151515` | `#e9ebdf` |
| `--tile-selection-fill` | `#b44e33` | `#e8765e` |
| `--tile-selection-glyph` | `#f7f8f4` | `#151515` |
| `--tile-control-track` | `#cbccc4` | `rgb(233 235 223 / 0.16)` |
| `--tile-control-track-hover` | `#bcbdb2` | `rgb(233 235 223 / 0.24)` |
| `--tile-control-thumb` | `#f7f8f4` | `#f7f8f4` |
| `--tile-control-thumb-on` | `#f7f8f4` | `#21231d` |
| `--radius-row` | `0.25rem` | — |
| `--radius-control` | `0.375rem` | — |
| `--radius-surface` | `0.625rem` | — |
| `--radius-popup` | `0.625rem` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-canvas.css`；跨色调契约见根目录 `DESIGN.md`。
