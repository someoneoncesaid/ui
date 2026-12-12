# Klein 色调

纯白画布与克莱因蓝强调，表现层规则与 white 相同，仅色板不同。深色外观是深蓝纸面：纯白纸面转入深海军蓝底（亮色墨色 `#10162b` 成为深色表面 `#11172b`），克莱因蓝沿自身色相提亮为 `#5b7fff` 并以深蓝纸面色作其上的文字（原色 `#002fa7` 在深底上仅约 1.8:1），悬停反向提亮为 `#7d95ff`；控件轨道与选中滑块在深色下显式定义，其余派生 token（发丝按钮边框、选中填充、控件填充、成功/警告）随角色色与 `color-scheme` 自动适配。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#ffffff` | `#0a0e1a` |
| `--tile-surface` | `#ffffff` | `#11172b` |
| `--tile-surface-raised` | `var(--tile-surface)` | `#182139` |
| `--tile-surface-2` | `#eef1f9` | `#202b45` |
| `--tile-ink` | `#10162b` | `#e9edf9` |
| `--tile-ink-2` | `#4c556e` | `#a6afc6` |
| `--tile-ink-3` | `#6a7290` | `#7f89a3` |
| `--tile-border` | `#d8ddea` | `#26304c` |
| `--tile-control-border` | `#818aa1` | `#6f7a99` |
| `--tile-border-strong` | `#626c85` | `#8d99b5` |
| `--tile-rule` | `#e7eaf2` | `#1c253e` |
| `--tile-accent` | `#002fa7` | `#5b7fff` |
| `--tile-accent-hover` | `#00227c` | `#7d95ff` |
| `--tile-accent-tint` | `#e7ecfb` | `rgb(91 127 255 / 16%)` |
| `--tile-accent-ink` | `#ffffff` | `#0a0e1a` |
| `--tile-danger` | `#b42318` | `#ff8a75` |
| `--tile-danger-tint` | `#fee4e2` | `rgb(255 138 117 / 14%)` |
| `--tile-overlay` | `rgb(16 22 43 / 32%)` | `rgb(2 6 23 / 60%)` |
| `--tile-control-track` | `var(--tile-rule)` | `#26304c` |
| `--tile-control-track-hover` | `color-mix(in srgb, var(--tile-ink) 14%, var(--tile-surface))` | `#33405f` |
| `--tile-control-thumb-on` | `#ffffff` | `#0a0e1a` |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-klein.css`；跨色调契约见根目录 `DESIGN.md`。
