# Xiaoyuzhou 色调

`xiaoyuzhou` 是音频卡片风色调：浅蓝纸底 `#f4f7fa`、纯白单集纸面、蓝黑墨 `#16222d`，柔阴影（`y4 blur16` 墨色约 6%）无发丝环，页顶 260px 天光雾 `#ddf1fb → bg`；播放蓝只表示可听 / 正在播 / 可点——纯 sky `#25aee5` 存于 `--tile-signal`，仅作声波高能条、进度与选中图形，带字的强调色加深为 `#0773a8`（悬停 `#065f8d`，白字与浅蓝底上的时间戳均达 4.5:1），次级文字 `#5b7184`、未播放声波灰 `#cfdae3` 作控件轨道；圆角 16/20/24/24px，按钮呈胶囊，一屏只允许一个实心播放胶囊。深色为夜间收听：墨蓝底、纯 sky 强调配深墨字。表现层集中在 `packages/ui/src/styles/theme-xiaoyuzhou.css`。

## 色板 Token

| Token | Light | Dark |
| --- | --- | --- |
| `--tile-bg` | `#f4f7fa` | `#0f1a24` |
| `--tile-surface` | `#ffffff` | `#16222d` |
| `--tile-surface-raised` | `#ffffff` | `#1d2d3d` |
| `--tile-surface-2` | `#eaf2f8` | `#1f3040` |
| `--tile-ink` | `#16222d` | `#f2f7fb` |
| `--tile-ink-2` | `#5b7184` | `#a9bccb` |
| `--tile-ink-3` | `#7e93a6` | `#7e94a6` |
| `--tile-border` | `#dee8f0` | `#2a3e52` |
| `--tile-control-border` | `#7e96ab` | `#8098ac` |
| `--tile-border-strong` | `#6b8296` | `#9db4c6` |
| `--tile-button-border` | `#dee8f0` | `#2a3e52` |
| `--tile-rule` | `#e6eff5` | `#263b50` |
| `--tile-accent` | `#0773a8` | `#25aee5` |
| `--tile-accent-hover` | `#065f8d` | `#63c7ef` |
| `--tile-accent-tint` | `#e6f5fc` | `rgb(37 174 229 / 16%)` |
| `--tile-accent-ink` | `#ffffff` | `#0f1a24` |
| `--tile-danger` | `#b42318` | `#ff8a75` |
| `--tile-danger-tint` | `#fbe9e7` | `rgb(255 138 117 / 0.14)` |
| `--tile-success` | `#0e7a5f` | `#4cc38a` |
| `--tile-warning` | `#8a5a00` | `#f5c344` |
| `--tile-overlay` | `rgb(22 34 45 / 34%)` | `rgb(4 10 16 / 60%)` |
| `--tile-control-fill` | `#0773a8` | `#25aee5` |
| `--tile-selection-fill` | `#0773a8` | `#25aee5` |
| `--tile-selection-glyph` | `#ffffff` | `#0f1a24` |
| `--tile-control-track` | `#cfdae3` | `#2a3e52` |
| `--tile-control-track-hover` | `#b9cbd9` | `#38516a` |
| `--tile-control-thumb` | `#ffffff` | `#ffffff` |
| `--tile-control-thumb-on` | `#ffffff` | `#0f1a24` |
| `--tile-signal` | `#25aee5` | `#25aee5` |
| `--radius-row` | `16px` | — |
| `--radius-control` | `20px` | — |
| `--radius-popup` | `24px` | — |
| `--radius-surface` | `24px` | — |
| `--ui-radius` | `20px` | — |

令牌的完整定义（含表现层规则）见 `packages/ui/src/styles/theme-xiaoyuzhou.css`；跨色调契约见根目录 `DESIGN.md`。
