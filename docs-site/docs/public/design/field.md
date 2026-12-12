# Field 色调

`field` 是仪器风色调：白画布、浅灰机身（`--tile-surface: #f5f5f5`）、发丝线（`#e5e5e5`）、无投影（阴影只剩发丝环）、键位圆角收紧至 8/10/12px、字体栈以 Helvetica Neue 开头。颜色只允许出现在小面积信号上：文本强调橙加深为 `#c2410c` 以满足 4.5:1（悬停 `#9a3412`），纯信号橙 `#f05a24` 存于 `--tile-signal`，仅用于 ≤14px 圆点、LED 与黑屏图形。嵌入式小屏用 `--tile-screen`/`--tile-screen-ink`（等宽字只活在屏内），四色编码器用 `--tile-encoder-blue/green/yellow` 加 `--tile-signal`，位置固定、橙格必须指向屏上被强调的对象。`field` 深色是常亮屏幕模式：机身转深灰、小屏保持纯黑、信号橙恢复原色。细字重排版（大数字 Thin、标签小写、`((n))` 编号）是该色调下的组合约定，见文档站设计规范页的仪器屏示例；弱文字 `--tile-ink-3: #b2b2b2` 只用于编号等装饰性元信息，不承载关键文本。圆角收紧、平面浮层与选中橙点等 token 之外的表现层规则集中在 `packages/ui/src/styles/theme-field.css`（`@scope [data-tone="field"]`），与 apple 色调的 `theme-apple.css` 同构。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#ffffff` | `#161517` |
| `--tile-surface` | `#f5f5f5` | `#1e1d1f` |
| `--tile-surface-raised` | `#ffffff` | `#262527` |
| `--tile-surface-2` | `#e5e5e5` | `#2e2d2f` |
| `--tile-ink` | `#0f0e12` | `#f5f5f5` |
| `--tile-ink-2` | `#767676` | `#b2b2b2` |
| `--tile-ink-3` | `#b2b2b2` | `#8c8c8c` |
| `--tile-border` | `#e5e5e5` | `#3a393c` |
| `--tile-control-border` | `#767676` | `#8c8c8c` |
| `--tile-border-strong` | `#595959` | `#b2b2b2` |
| `--tile-rule` | `#e5e5e5` | `#2a292c` |
| `--tile-accent` | `#c2410c` | `#f05a24` |
| `--tile-accent-hover` | `#9a3412` | `#ff7a3d` |
| `--tile-accent-tint` | `#f9ece7` | `#351f19` |
| `--tile-accent-ink` | `#ffffff` | `#0f0e12` |
| `--tile-danger` | `#b81d13` | `#ff8a75` |
| `--tile-danger-tint` | `#f8e8e7` | `#331c19` |
| `--tile-success` | `#006837` | `#4cc38a` |
| `--tile-warning` | `#8a5a00` | `#f5c344` |
| `--tile-overlay` | `rgb(15 14 18 / 32%)` | `rgb(0 0 0 / 56%)` |
| `--tile-button-border` | `#cccccc` | `#3a393c` |
| `--tile-control-fill` | `#0f0e12` | `#f5f5f5` |
| `--tile-selection-fill` | `#0f0e12` | `#f5f5f5` |
| `--tile-selection-glyph` | `#ffffff` | `#0f0e12` |
| `--tile-control-track` | `#e5e5e5` | `#2e2d2f` |
| `--tile-control-track-hover` | `#cccccc` | `#3a393c` |
| `--tile-screen` | `#0f0e12` | `#0f0e12` |
| `--tile-screen-ink` | `#ffffff` | `#ffffff` |
| `--tile-signal` | `#f05a24` | `#f05a24` |
| `--tile-encoder-blue` | `#0071bb` | `#4dabe0` |
| `--tile-encoder-green` | `#006837` | `#4cc38a` |
| `--tile-encoder-yellow` | `#fab413` | `#fab413` |
| `--radius-row` | `8px` | — |
| `--radius-control` | `10px` | — |
| `--radius-popup` | `12px` | — |
| `--radius-surface` | `12px` | — |
| `--ui-radius` | `10px` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-field.css`；跨色调契约见根目录 `DESIGN.md`。
