# RedNote 色调

RedNote-inspired tone (mobile content-feed design language): a snow-white waterfall wall (#f5f5f5) carrying white note cards with small crisp corners and no shadows — separation comes from the ground difference and hairlines, never elevation. A single vivid red is kept for the places that ask for action: primary buttons, selection, dots. The reference red #ff2442 is deepened one step to #e6193c so white primary text holds the 4.5:1 contrast the custom tones are held to, and the secondary grey is deepened likewise. Primary and secondary buttons are capsules; other controls keep small radii. Import on demand after components.css.

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#f5f5f5` | `#17171a` |
| `--tile-surface` | `#ffffff` | `#232327` |
| `--tile-surface-raised` | `#ffffff` | `#2c2c30` |
| `--tile-surface-2` | `#f0f0f0` | `#2a2a2e` |
| `--tile-ink` | `#333333` | `#f2f2f2` |
| `--tile-ink-2` | `#6e6e6e` | `#a8a8ad` |
| `--tile-ink-3` | `#8a8a8a` | `#8a8a8a` |
| `--tile-border` | `#f0f0f0` | `#333338` |
| `--tile-control-border` | `#8a8a8a` | `#6e6e73` |
| `--tile-border-strong` | `#767676` | `#8a8a8a` |
| `--tile-rule` | `#f0f0f0` | `#2a2a2e` |
| `--tile-accent` | `#e6193c` | `#e6193c` |
| `--tile-accent-hover` | `#c8102e` | `#c8102e` |
| `--tile-accent-tint` | `#ffe9ec` | `rgb(230 25 60 / 0.16)` |
| `--tile-accent-ink` | `#ffffff` | `#ffffff` |
| `--tile-danger` | `#b42318` | `#ff8a75` |
| `--tile-danger-tint` | `#fdecea` | `rgb(255 138 117 / 0.14)` |
| `--tile-success` | `#0e7a4f` | `#4cc38a` |
| `--tile-warning` | `#8a5a00` | `#f5c344` |
| `--tile-overlay` | `rgb(34 34 34 / 32%)` | `rgb(0 0 0 / 56%)` |
| `--tile-control-track` | `#e0e0e0` | `#3a3a3e` |
| `--tile-control-track-hover` | `#cccccc` | `#4a4a4e` |
| `--radius-row` | `4px` | — |
| `--radius-control` | `12px` | — |
| `--radius-popup` | `8px` | — |
| `--radius-surface` | `6px` | — |
| `--ui-radius` | `12px` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-rednote.css`；跨色调契约见根目录 `DESIGN.md`。
