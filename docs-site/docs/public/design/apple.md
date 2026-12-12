# Apple 色调

Apple-inspired tone (iOS 26 Liquid Glass design language): pale air background, monochrome ink controls, jade only as a data signal. Ember is darkened one step from the reference #d9480f so danger text keeps the 4.5:1 contrast the custom tones are held to. Radii follow the concentric system: surface 28 (hero card), popup 26 (content card), row 12 (inner tile), control 20 (capsule-leaning controls).

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#f3f4f6` | `#0b0c0e` |
| `--tile-surface` | `#ffffff` | `#1c1d20` |
| `--tile-surface-raised` | `#ffffff` | `#232428` |
| `--tile-surface-2` | `#f4f4f6` | `#26272b` |
| `--tile-ink` | `#111114` | `#f5f5f7` |
| `--tile-ink-2` | `#63636a` | `#a1a1a6` |
| `--tile-ink-3` | `#9c9ca3` | `#7c7c82` |
| `--tile-border` | `#e3e3e8` | `#2e2f33` |
| `--tile-control-border` | `#8a8a92` | `#55565c` |
| `--tile-border-strong` | `#7e7e87` | `#6e6f76` |
| `--tile-button-border` | `#e3e3e8` | `#2e2f33` |
| `--tile-rule` | `rgb(17 17 20 / 0.07)` | `rgb(255 255 255 / 0.08)` |
| `--tile-accent` | `#111114` | `#f5f5f7` |
| `--tile-accent-hover` | `#26262b` | `#ffffff` |
| `--tile-accent-tint` | `rgb(17 17 20 / 0.08)` | `rgb(245 245 247 / 0.12)` |
| `--tile-accent-ink` | `#ffffff` | `#111114` |
| `--tile-danger` | `#c9400b` | `#f0703a` |
| `--tile-danger-tint` | `rgb(201 64 11 / 0.1)` | `rgb(240 112 58 / 0.14)` |
| `--tile-success` | `#1a9e6f` | `#2fbe86` |
| `--tile-warning` | `#97600a` | `#e3b341` |
| `--tile-overlay` | `rgb(17 17 20 / 0.32)` | `rgb(0 0 0 / 0.5)` |
| `--tile-control-fill` | `#111114` | `#f5f5f7` |
| `--tile-selection-fill` | `#111114` | `#f5f5f7` |
| `--tile-selection-glyph` | `#ffffff` | `#111114` |
| `--tile-control-track` | `rgb(17 17 20 / 0.12)` | `rgb(255 255 255 / 0.16)` |
| `--tile-control-track-hover` | `rgb(17 17 20 / 0.18)` | `rgb(255 255 255 / 0.22)` |
| `--radius-row` | `0.75rem` | — |
| `--radius-control` | `1.25rem` | — |
| `--radius-surface` | `1.75rem` | — |
| `--radius-popup` | `1.625rem` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-apple.css`；跨色调契约见根目录 `DESIGN.md`。
