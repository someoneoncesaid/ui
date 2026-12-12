# White 色调

默认色调：中性灰阶体系，是全部色调的基准。完整契约（角色表、尺寸、交互细则）见根目录 `DESIGN.md`，此处仅列色板。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `oklch(100% 0 0)` | `oklch(19% 0 0)` |
| `--tile-surface` | `oklch(100% 0 0)` | `oklch(21.5% 0 0)` |
| `--tile-surface-raised` | `oklch(100% 0 0)` | `oklch(24% 0 0)` |
| `--tile-surface-2` | `oklch(97.8% 0 0)` | `oklch(26% 0 0)` |
| `--tile-ink` | `oklch(15% 0 0)` | `oklch(96% 0 0)` |
| `--tile-ink-2` | `oklch(46% 0 0)` | `oklch(77% 0 0)` |
| `--tile-ink-3` | `oklch(59% 0 0)` | `oklch(64% 0 0)` |
| `--tile-border` | `oklch(93.5% 0 0)` | `oklch(29% 0 0)` |
| `--tile-control-border` | `oklch(82% 0 0)` | `oklch(40% 0 0)` |
| `--tile-border-strong` | `oklch(82% 0 0)` | `oklch(40% 0 0)` |
| `--tile-button-border` | `oklch(93.5% 0 0)` | `oklch(29% 0 0)` |
| `--tile-rule` | `oklch(96.5% 0 0)` | `oklch(25% 0 0)` |
| `--tile-accent` | `oklch(33% 0 0)` | `oklch(80% 0 0)` |
| `--tile-accent-hover` | `oklch(24% 0 0)` | `oklch(91% 0 0)` |
| `--tile-accent-tint` | `oklch(33% 0 0 / 0.1)` | `oklch(80% 0 0 / 0.13)` |
| `--tile-accent-ink` | `oklch(100% 0 0)` | `oklch(19% 0 0)` |
| `--tile-danger` | `oklch(53% 0.18 10)` | `oklch(71% 0.155 8)` |
| `--tile-danger-tint` | `color-mix(in oklab, oklch(53% 0.18 10) 10%, transparent)` | `color-mix(in oklab, oklch(71% 0.155 8) 10%, transparent)` |
| `--tile-success` | `oklch(50% 0.12 162)` | `oklch(79% 0.14 162)` |
| `--tile-warning` | `oklch(55% 0.12 68)` | `oklch(83% 0.12 78)` |
| `--tile-control-fill` | `oklch(23% 0 0)` | `oklch(62% 0 0)` |
| `--tile-selection-fill` | `oklch(23% 0 0)` | `oklch(93% 0 0)` |
| `--tile-selection-glyph` | `oklch(100% 0 0)` | `oklch(19% 0 0)` |
| `--tile-control-track` | `oklch(89.5% 0 0)` | `oklch(33% 0 0)` |
| `--tile-control-track-hover` | `oklch(86% 0 0)` | `oklch(37% 0 0)` |
| `--tile-control-thumb` | `oklch(100% 0 0)` | `oklch(97% 0 0)` |
| `--tile-control-thumb-on` | `oklch(100% 0 0)` | `oklch(19% 0 0)` |
| `--tile-font-sans` | `var(--font-inter, "Inter Variable"), sans-serif` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-white.css`；跨色调契约见根目录 `DESIGN.md`。
