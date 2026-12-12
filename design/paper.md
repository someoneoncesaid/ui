# Paper 色调

暖白画布与蓝色操作色，是与默认主题最接近的暖色变体；表现层规则与 white 相同，仅色板不同。深色外观是深暖炭纸面：亮色墨色 `#211d18` 成为深色表面，亮色画布 `#f4f1eb` 成为深色文字，蓝色沿自身色相提亮为 `#60a5fa` 并以深色纸面作其上的文字（原色 `#1d4ed8` 在深底上仅约 2.7:1），悬停反向提亮为 `#93c5fd`；控件轨道与选中滑块在深色下显式定义，其余派生 token（发丝按钮边框、选中填充、控件填充、成功/警告）随角色色与 `color-scheme` 自动适配。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#f4f1eb` | `#1a1713` |
| `--tile-surface` | `#fffdf9` | `#211d18` |
| `--tile-surface-raised` | `var(--tile-surface)` | `#29241e` |
| `--tile-surface-2` | `#ebe6dc` | `#322b23` |
| `--tile-ink` | `#211d18` | `#f4f1eb` |
| `--tile-ink-2` | `#625c52` | `#b0a696` |
| `--tile-ink-3` | `#746c60` | `#968a79` |
| `--tile-border` | `#d8d0c2` | `#3a342b` |
| `--tile-control-border` | `#8b7d68` | `#8b7d68` |
| `--tile-border-strong` | `#746654` | `#a5937a` |
| `--tile-rule` | `#e5ded2` | `#2c2720` |
| `--tile-accent` | `#1d4ed8` | `#60a5fa` |
| `--tile-accent-hover` | `#1e40af` | `#93c5fd` |
| `--tile-accent-tint` | `#e8eefc` | `rgb(96 165 250 / 16%)` |
| `--tile-accent-ink` | `#ffffff` | `#1a1713` |
| `--tile-danger` | `#a83232` | `#ff8a75` |
| `--tile-danger-tint` | `#fbe9e7` | `rgb(255 138 117 / 14%)` |
| `--tile-overlay` | `rgb(33 29 24 / 32%)` | `rgb(12 10 8 / 56%)` |
| `--tile-control-track` | `var(--tile-rule)` | `#3a342b` |
| `--tile-control-track-hover` | `color-mix(in srgb, var(--tile-ink) 14%, var(--tile-surface))` | `#4a4236` |
| `--tile-control-thumb-on` | `#ffffff` | `#1a1713` |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-paper.css`；跨色调契约见根目录 `DESIGN.md`。
