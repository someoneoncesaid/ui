# Jike 色调

Jike-inspired tone (community feed design language): snow-white ground with pale grey bands (#f4f4f4) instead of floating cards, neutral ink text, and one brand yellow that only ever serves as fill or highlighter — never as text colour, and always carrying black type. The pure reference yellow #ffe411 is kept as the accent; because it cannot form a visible focus ring on white, the ring tokens below deepen it to an olive yellow while fills keep the bright original. Secondary grey is deepened from the reference #a6a6a6 to hold 4.5:1 body contrast. Radii: poster and popup 14px, rows 10px, controls 12px. Import on demand after components.css.

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#ffffff` | `#17171a` |
| `--tile-surface` | `#ffffff` | `#222226` |
| `--tile-surface-raised` | `#ffffff` | `#2a2a2e` |
| `--tile-surface-2` | `#f4f4f4` | `#26262b` |
| `--tile-ink` | `#2b2b2b` | `#f2f2f2` |
| `--tile-ink-2` | `#767676` | `#a8a8ad` |
| `--tile-ink-3` | `#a6a6a6` | `#8a8a8a` |
| `--tile-border` | `#f4f4f4` | `#333338` |
| `--tile-control-border` | `#8a8a8a` | `#6e6e73` |
| `--tile-border-strong` | `#767676` | `#8a8a8a` |
| `--tile-rule` | `#f4f4f4` | `#2a2a2e` |
| `--tile-accent` | `#ffe411` | `#ffe411` |
| `--tile-accent-hover` | `#f5d900` | `#f5d900` |
| `--tile-accent-tint` | `#fff3ad` | `rgb(255 228 17 / 0.16)` |
| `--tile-accent-ink` | `#2b2b2b` | `#2b2b2b` |
| `--tile-danger` | `#b42318` | `#ff8a75` |
| `--tile-danger-tint` | `#fdecea` | `rgb(255 138 117 / 0.14)` |
| `--tile-success` | `#0e7a4f` | `#4cc38a` |
| `--tile-warning` | `#8a7100` | `#e3c565` |
| `--tile-overlay` | `rgb(43 43 43 / 32%)` | `rgb(0 0 0 / 56%)` |
| `--tile-control-track` | `#e5e5e5` | `#3a3a3e` |
| `--tile-control-track-hover` | `#d4d4d4` | `#4a4a4e` |
| `--radius-row` | `10px` | — |
| `--radius-control` | `12px` | — |
| `--radius-popup` | `14px` | — |
| `--radius-surface` | `14px` | — |
| `--ui-radius` | `12px` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-jike.css`；跨色调契约见根目录 `DESIGN.md`。
