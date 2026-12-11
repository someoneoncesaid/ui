---
name: Oncesaid UI Docs Login System Design
site: docs-site (Rspress)
status: draft
source: "docs-site/theme/index.tsx, packages/ui/src/theme-scope.tsx"
---

# 文档站登录功能系分（系统分析与设计）

| 项 | 内容 |
| --- | --- |
| 文档 | 文档站登录功能 — 系统分析与设计（系分） |
| 版本 | v0.1（初稿，待评审） |
| 状态 | 待确认 §12 的决策问题后排期 |
| 适用范围 | `docs-site`（Rspress 文档站），部署目标 GitHub Pages |
| 关联规范 | [DESIGN.md](docs-site/docs/public/DESIGN.md)（视觉与交互契约）、`VISUAL_GUIDELINES.md` |
| 推荐后端 | Neon Auth（Managed Better Auth，托管于 Neon 分支的 `neon_auth` schema） |

## 1. 背景与目标

### 1.1 背景

文档站目前是纯静态站点：Rspress 构建后部署到 GitHub Pages，所有页面对游客公开。导航区只有主题切换（`SiteThemeSwitch`）。站内已有一个中后台演示页（`/admin`，`docs-site/docs/admin.mdx`），但它只是浏览器本地数据演示，未做任何访问控制。

随着站点承载的内容增加（私有演示、后续的用户级能力），需要引入登录态：识别当前用户、提供登录/注册/登出，并对受保护页面形成访问门槛。

### 1.2 目标

1. 访客可在导航区完成登录/注册/登出，登录后在全站保持会话（刷新、跳页不丢失）。
2. 登录页与导航区状态（登录按钮 / 用户头像菜单）遵循 `DESIGN.md` 的 token 与组件规范，复用 `@oncesaid/ui` 现有组件，不新造原语。
3. 受保护页面（首批：`/admin`）未登录自动跳转登录页，登录后回到原目标页。
4. 方案必须适配**无自有后端**的静态部署（GitHub Pages），不引入常驻服务进程。

### 1.3 非目标（本期不做）

- 全站强制登录（组件文档、设计规范仍对游客公开）。
- 角色/权限体系（管理员、组织成员等）、计费、MFA、Passkey、手机号登录。
- 文档内容本身的服务端数据接口（当前内容均为构建期静态资源）。

## 2. 现状分析

| 维度 | 现状（以源码为准） | 对登录设计的影响 |
| --- | --- | --- |
| 站点形态 | Rspress v2 静态站点，`pnpm docs:build` 产出静态文件 | 无服务端，登录必须由托管 IdP + 浏览器端 SDK 完成，不能自建 auth server 挂在同源下 |
| 部署 | GitHub Pages，生产 `DOCS_BASE=/ui/`，站点根路径为 `/ui/` | 所有回调地址、跳转目标必须带 `/ui/` 前缀；trusted domain 按 origin 注册（无尾斜杠） |
| 主题注入点 | `docs-site/theme/index.tsx` 的 `Layout` 通过 `afterRightNavItems` 挂载 `SiteThemeSwitch` | 登录入口按同一插槽扩展，不改 Rspress 内部导航组件 |
| UI 组件库 | `@oncesaid/ui` 已提供 `Field/FieldGroup`、`Input`、`PasswordInput`、`Checkbox`、`Button`（`primary/secondary/ghost/danger`，sm/md/lg）、`Avatar`、`Menu`、`Toast` | 登录表单全部用现有组件组合；错误文案走 Field 的 `error` 通道 |
| 主题作用域 | `ThemeRoot`（`tone` × `appearance`），文档站跟随 Rspress 明暗（`SiteThemeSwitch`、`demos/demo-shell.tsx` 的读法） | 登录页与导航登录态须包在 `ThemeRoot tone="white"` 内并跟随站内明暗，不分支写死颜色 |
| 会话现状 | 无任何登录态；主题偏好存 `localStorage`（`rspress-theme-appearance`） | 新引入会话存储需与现有 storage 键隔离命名 |
| 受保护内容 | `/admin` 为 `BrowserOnly` 包裹的纯前端演示（本地数据） | 门控只能做客户端跳转，属体验门槛而非安全边界（见 §9） |

## 3. 需求分析

### 3.1 角色

| 角色 | 说明 |
| --- | --- |
| 游客 | 未登录访客，可浏览全部公开文档 |
| 注册用户 | 通过邮箱密码或 GitHub OAuth 登录的用户 |
| 站点管理员 | 本期无此角色；预留，见非目标 |

### 3.2 功能需求

| 编号 | 需求 | 验收要点 |
| --- | --- | --- |
| FR-01 | 邮箱密码注册：邮箱 + 密码 + 昵称，提交校验，失败在字段旁显示错误 | 重复邮箱、弱密码有明确文案；成功后进入已登录态或验证流程（§6.4） |
| FR-02 | 邮箱密码登录：账号不存在/密码错误统一提示无效凭据，不泄露账号是否存在 | 错误文案为「邮箱或密码不正确」一类，不区分两种失败 |
| FR-03 | GitHub 社交登录：一键跳转 GitHub 授权，回调后自动建立会话并回到目标页 | 生产域名下可用自有 OAuth App（§7.3） |
| FR-04 | 会话保持：刷新、站内跳页、关闭重开后仍登录；会话过期后导航区回落登录按钮 | `getSession()` 恢复成功；过期不报错、不白屏 |
| FR-05 | 登出：头像菜单「退出登录」，清除会话并回到公开页（受保护页登出则跳公开首页） | 登出后 `/admin` 立即被门控拦截 |
| FR-06 | 路由门控：未登录访问 `/admin`（及后续受保护页清单）→ 跳 `/login`，登录成功后回原路径 | `?redirect=` 只接受站内相对路径，防开放重定向 |
| FR-07 | 登录页直达：`/login`、`/signup` 两页（或同页模式切换，§6.2 定版），页内含「忘记密码」入口 | 忘记密码页可独立访问（未登录白名单） |
| FR-08 | 导航区状态：未登录显示「登录」按钮；已登录显示头像（有图显图，无图显首字母），点击展开菜单（邮箱、退出） | 移动端导航同样可见（插槽在移动菜单内亦渲染） |

### 3.3 非功能需求

| 编号 | 需求 |
| --- | --- |
| NFR-01 | 无障碍：所有交互可键盘操作、焦点可见；错误与字段关联（`aria-describedby`），不只靠颜色传达状态（DESIGN.md 硬性要求） |
| NFR-02 | 性能：登录代码按页懒加载，不显著增大首页包体；SDK 未就绪不阻塞首屏（`BrowserOnly` + 骨架/空状态） |
| NFR-03 | 明暗与 tone 一致：登录区域在 light/dark 下均可读，对比度沿用 token 体系 |
| NFR-04 | 可降级：Auth 服务不可达或未配置（env 缺失）时，公开页面照常可用，仅登录入口提示不可用，不白屏 |
| NFR-05 | 配置外置：Auth URL、trusted domain、OAuth 凭据全部走环境配置/托管后台，不硬编码进仓库，CI 构建可注入 |

## 4. 方案选型

### 4.1 候选方案对比

| | A. 纯前端 Mock 登录 | B. Neon Auth（Managed Better Auth）★推荐 | C. 自建 Better Auth（Neon Function 托管） |
| --- | --- | --- | --- |
| 形态 | `localStorage` 假会话 + 本地校验 | Neon 托管用户/会话（`neon_auth` schema），浏览器端 `@neon/auth` SDK | 自己跑 Better Auth 服务端（Function），需维护代码与部署 |
| 适配静态站 | ✅ 零后端 | ✅ SDK 直连托管 Auth，无需同源代理 | ⚠️ 需额外部署和运维一个函数服务 |
| 邮箱密码/重置/验证 | 需自造（且无真实邮件） | ✅ 内置（含验证邮件、OTP、重置） | ✅ 但需自行接 SMTP 与模板 |
| GitHub/Google OAuth | ❌ 无法真实授权 | ✅ 支持；生产 GitHub 需自有 OAuth App 配到 Neon 侧 | ✅ 需自己保管 client secret 轮换 |
| 账号持久化/多端一致 | ❌ 仅当前浏览器 | ✅ 服务端会话，跨设备 | ✅ |
| 安全责任 | 无（默认不安全） | 托管方承担密码哈希、会话签名 | 全部自负（含漏洞修复） |
| 成本/工期 | 最快（1–2 天出 UI） | 中（需开 Neon 项目并配置，§10） | 最慢，能力溢出本期需求 |
| 适用阶段 | P0 占位演示 | 正式上线 | 出现 Managed 不支持的插件需求时（MFA 等）再迁 |

### 4.2 决策

- **正式方案选 B（Neon Auth）**：静态站无需服务端进程即可获得真实账号体系；GitHub OAuth 与邮箱密码均在托管侧完成，前端只持有公开配置（Auth URL），无 secret。
- **P0 用 A 兜底**：若 Neon 项目尚未就绪，先以 Mock 适配器实现同一套 UI 与 `AuthAdapter` 接口（§6.1），后续无痛替换为 Neon 适配器。Mock 账号仅限演示，界面不得宣称可保存真实账号。
- 方案 C 仅在出现 Managed 不支持能力（MFA/Passkey/自定义插件）时重新评估，本期不做。

## 5. 总体设计

### 5.1 架构

```mermaid
flowchart LR
    subgraph 浏览器
      NAV[导航区 AuthNav<br/>登录按钮 / 头像菜单]
      LOGIN[/login · /signup 页面<br/>LoginForm]
      GUARD[RequireAuth 路由门控<br/>/admin 等受保护页]
      CLIENT[@neon/auth 客户端]
      NAV --> CLIENT
      LOGIN --> CLIENT
      GUARD --> CLIENT
    end
    CLIENT -->|HTTPS: signIn / signUp / getSession / signOut| NEON[Neon Managed Auth<br/>neon_auth schema]
    CLIENT -->|OAuth 跳转| GH[GitHub OAuth]
    GH -->|回调| NEON
    NEON -->|验证 / 重置邮件| MAIL[托管邮件<br/>共享 SMTP 起步]
```

要点：

- 前端与 Neon Auth 之间是跨域 HTTPS 调用（无同源代理），靠 **trusted domains** 白名单约束 origin（§7.2）。
- GitHub OAuth 的 code 交换由 Neon 托管侧完成，前端不接触 client secret。
- 会话由 SDK 管理（cookie/token），前端不自造 token 存储格式。

### 5.2 模块划分与文件清单

下表为拟新增/修改文件（实现期以此为准，路径相对仓库根）：

| 文件 | 动作 | 职责 |
| --- | --- | --- |
| `docs-site/auth/client.ts` | 新增 | 创建 `@neon/auth` 客户端，导出类型与适配器接口；env 缺失时回落 Mock 适配器并标记未配置 |
| `docs-site/auth/AuthProvider.tsx` | 新增 | React Context：`session/user/status` 与 `signIn/signUp/signOut/signInSocial`；挂载时 `getSession()` 恢复会话 |
| `docs-site/auth/RequireAuth.tsx` | 新增 | 路由门控组件：未登录（且会话查询已决）→ 跳 `/login?redirect=<原路径>`；加载中显示骨架 |
| `docs-site/theme/components/AuthNav.tsx` | 新增 | 导航区登录态 UI：登录按钮 / 头像菜单（`Avatar` + `Menu`） |
| `docs-site/theme/index.tsx` | 修改 | `afterRightNavItems` 由单个 `SiteThemeSwitch` 改为并排 `SiteThemeSwitch + AuthNav`；`Layout` 包一层 `AuthProvider` |
| `docs-site/components/LoginForm.tsx` | 新增 | 登录/注册表单（模式切换）：`Field` 体系 + `Input` + `PasswordInput` + `Checkbox` + `Button` |
| `docs-site/docs/login.mdx` | 新增 | `/login` 页：`BrowserOnly` 包裹 `LoginForm`（沿用 `admin.mdx` 模式） |
| `docs-site/docs/signup.mdx` | 新增（可选） | `/signup` 独立页；若选同页切换模式则不建，见 §6.2 |
| `docs-site/docs/admin.mdx` | 修改 | `AdminDemo` 外包 `RequireAuth` |
| `docs-site/rspress.config.ts` | 修改 | 注入公开 env（`VITE_NEON_AUTH_URL` 或等价 define，§7.1）；登录/注册页不进 llms 索引（比照 `/admin-preview` 的 exclude 写法） |
| `docs-site/package.json` | 修改 | 新增 `@neon/auth` 依赖（不引入 Better Auth UI/shadcn，避免与本站组件体系冲突） |

### 5.3 核心流程（时序）

```mermaid
sequenceDiagram
    participant U as 用户
    participant N as AuthNav / LoginForm
    participant C as @neon/auth 客户端
    participant A as Neon Auth
    U->>N: 访问 /admin（未登录）
    N-->>U: RequireAuth 跳转 /login?redirect=/admin
    U->>N: 输入邮箱密码并提交
    N->>C: signIn.email({ email, password })
    C->>A: POST 登录
    alt 成功
        A-->>C: session
        C-->>N: { data, error: null }
        N-->>U: 跳回 redirect（/admin），导航区显示头像
    else 失败
        A-->>C: error（无效凭据）
        C-->>N: 统一文案提示（FR-02）
        N-->>U: 停留在登录页，字段错误态
    end
```

社交登录流程：`signIn.social({ provider: "github", callbackURL })` → 浏览器跳转 GitHub → Neon 托管回调端点完成交换 → SDK 以 iframe/verifier 机制把会话交回页面 → 页面按 `callbackURL` 落地（SDK 内部处理，不要自实现握手）。

### 5.4 会话状态机

```mermaid
stateDiagram-v2
    [*] --> checking: 首次加载
    checking --> anonymous: 无会话 / 查询失败
    checking --> authenticated: getSession 成功
    anonymous --> authenticating: 提交登录/注册
    authenticating --> authenticated: 成功
    authenticating --> anonymous: 失败（展示错误）
    authenticated --> anonymous: 登出 / 会话过期
    anonymous --> [*]
```

规则：状态为 `checking` 时导航区显示占位（不闪烁登录按钮），受保护页显示加载骨架；只有进入终态才渲染门控结论。

## 6. 详细设计

### 6.1 客户端与适配器接口

前端只依赖一个内部接口，Neon 与 Mock 两种实现可替换（P0→正式切换不动 UI）：

```ts
// docs-site/auth/client.ts（接口示意，实现期对齐 @neon/auth 实际导出）
export interface AuthUser { id: string; email: string; name?: string | null; image?: string | null }

export interface AuthAdapter {
  getSession(): Promise<{ user: AuthUser | null }>;
  signInEmail(input: { email: string; password: string }): Promise<{ error: AuthError | null }>;
  signUpEmail(input: { email: string; password: string; name: string }): Promise<{ error: AuthError | null }>;
  signInSocial(provider: "github" | "google"): Promise<void>; // 跳转式，无返回值
  signOut(): Promise<void>;
}
```

Neon 实现要点（以 `@neon/auth` React/Vite 用法为准）：

```ts
import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/adapters"; // 以安装版本导出路径核对

export const authClient = createAuthClient(import.meta.env.VITE_NEON_AUTH_URL, {
  adapter: BetterAuthReactAdapter(),
});
```

- 保持 Neon wrapper，不换 bare `better-auth/client`（wrapper 负责 OAuth verifier、iframe popup 与 JWT 处理）。
- 所有调用结果为 `{ data, error }` 形状；`error` 需映射为用户文案（§6.5），未预期错误统一兜底文案并打 console。
- 若启用 React 适配器以使用 `useSession`，适配器工厂调用必须带 `()`；不需要 hook 时可走 vanilla 方法（`getSession()` 等）。

### 6.2 页面与路由

| 路由 | 页面 | 可见性 | 说明 |
| --- | --- | --- | --- |
| `/login` | 登录页 | 公开（白名单） | 独立文档页 + `BrowserOnly` 表单；已登录访问则直接跳 `redirect` 或首页 |
| `/signup` | 注册页 | 公开（白名单） | 与登录共用 `LoginForm` 的 `mode`；是否独立页见待确认 Q2 |
| `/forgot-password` | 忘记密码 | 公开（白名单） | 调托管重置邮件；链接型重置邮件需自定义 SMTP（§7.4），验证码型可用共享 SMTP |
| `/admin` | 中后台演示 | 受保护 | 外包 `RequireAuth`（首批唯一门控页） |
| 其余文档页 | 组件/设计规范等 | 公开 | 不变 |

路径前缀：生产 `<base>/login`，代码取当前路径时必须经 Rspress 的 base 处理（用站内相对跳转并拼 `import.meta.env.BASE_URL` 或路由上下文给出的 base，不手写 `/ui/login`）。

开放重定向防护：`redirect` 参数只接受以单个 `/` 开头且不含 `//`、不含协议/site 的相对路径；不合法回落首页（规则对齐 Neon 的 safe-redirect 校验思路，本地再做一层过滤）。

### 6.3 组件映射（全部复用 `@oncesaid/ui`）

| 区域 | 组件 | 关键 props / 行为 |
| --- | --- | --- |
| 登录页容器 | `ThemeRoot tone="white"` + 页面级 `Panel` | 明暗跟随站内主题（同 `SiteThemeSwitch` 读法）；表面/圆角吃 token，不新色值 |
| 字段 | `Field`/`FieldGroup` + `Input(label, error)` | 邮箱 `type="email"`，`autoComplete="email"`；错误走 `error` 通道并与字段关联 |
| 密码 | `PasswordInput(label, error)` | 自带显示/隐藏切换；注册时 `autoComplete="new-password"`，登录时 `"current-password"` |
| 记住我 | `Checkbox`（会话保持由托管侧决定，此项一期仅作 UI 占位或省略，见待确认 Q4） | 不自研持久化逻辑 |
| 提交 | `Button variant="primary" size="md"` | 与字段同排同档（44px）；提交中进入加载态并防重复提交 |
| 次操作 | `Button variant="ghost"`（GitHub 登录、切换登录/注册、忘记密码为文本链接） | GitHub 按钮带 16px 图标 + 文案，同行图标描边一致 |
| 导航登录态 | `Avatar(src, alt, fallback)` 触发 `Menu` | 菜单含只读邮箱项、退出项（`Menu` 的 `items` 组合 API）；头像不可达时回退首字母 |
| 错误反馈 | 字段旁 `error` + 顶部 `Alert`-类状态区（有现成组件时复用） | 网络/服务错误放顶部状态区，凭据错误落密码字段 |

布局遵循 DESIGN.md：表单字段纵向间距取 `--space-4`（16px）一档，标题 4px 配说明，容器内距 `--space-6`（24px）；控件高度统一 md 档。

### 6.4 邮箱验证策略

- 一期默认：分支 Auth 配置中 **Verify email at signup 关闭**时，注册成功直接进已登录态，流程最短。
- 开启验证时：注册后展示验证码输入（`OTPInput` 如有现成样式可复用），验证码走共享 SMTP 可发；验证链接需自定义 SMTP 才能投递（§7.4）。二选一在实现前定版（待确认 Q3），UI 按定版实现、不双写。

### 6.5 错误映射（用户文案基线）

| 后端 error 情形 | 展示位置 | 文案（基线，实现期可微调语气） |
| --- | --- | --- |
| 凭据无效（邮箱不存在/密码错） | 密码字段 | 邮箱或密码不正确 |
| 邮箱已注册（注册） | 邮箱字段 | 该邮箱已注册，可直接登录 |
| 密码不满足策略 | 密码字段 | 密码至少 8 位（以托管侧策略为准回显具体要求） |
| 需要邮箱验证 | 顶部状态区 + 验证视图 | 请先完成邮箱验证再登录 |
| 社交账号邮箱冲突未关联 | 顶部状态区 | 该邮箱已有账号，请先用邮箱登录后关联 |
| 网络/服务不可用 | 顶部状态区 | 登录服务暂时不可用，请稍后重试 |

## 7. 接口与配置契约

### 7.1 客户端配置（公开配置，可进构建产物）

| 配置 | 来源 | 说明 |
| --- | --- | --- |
| `NEON_AUTH_BASE_URL` | `neon env pull` / `neon deploy` 写入 | 托管 Auth URL（含路径），服务端语义名 |
| `VITE_NEON_AUTH_URL` | 构建环境变量，文档站为 Rspress | 浏览器端读取名；Rspress 非 Vite，须在 `rspress.config.ts` 用 `builderConfig.source.define` 注入为 `import.meta.env.VITE_NEON_AUTH_URL`（或直接读 `process.env`，二选一实现时定版验证） |
| — | CI（GitHub Actions） | `docs:build` 步骤注入该变量；缺失时前端降级为 Mock/未配置态（NFR-04），公开页不受影响 |

不进前端的配置：OAuth client secret、cookie secret 等一律只存 Neon 托管侧。

### 7.2 Trusted domains（上线前必配）

Auth 只允许白名单 origin 发起/回跳，缺配会出现 `invalid domain`。origin 写法：带 scheme、无尾斜杠。

```bash
neon neon-auth domain add https://someoneoncesaid.github.io   # 生产（GitHub Pages）
neon neon-auth domain list                                    # 核对
# 本地 localhost 端口默认预批准，无需添加（项目可关闭该默认，配置时核对）
```

`callbackURL`（社交登录落地页）必须落在已信任 origin 下且带 `/ui/` base 前缀。

### 7.3 Neon 侧开通清单（一次性）

1. Neon 项目须在 **AWS 区**、且未启用 IP Allow / Private Networking，否则无法开启 Managed Auth。
2. 在项目配置中声明 `auth: true` 并 `neon deploy`（不要只 enable 不实现登录；反之建完表也不等于前端已接）。
3. GitHub OAuth：生产使用自有 OAuth App（共享凭据仅开发可用，GitHub/Vercel 提供方生产必须自有）；回调地址为 `{NEON_AUTH_BASE_URL}/callback/github` 形态（以托管侧生成值为准）。
4. Google OAuth 一期可选：开发期可共享凭据，生产同样换自有。

### 7.4 邮件

托管邮件默认共享 SMTP（`auth@mail.myneon.app`）：验证码、OTP、密码重置开箱可用；**验证链接不可投递**，链接型流程（验证链接、魔法链接）必须配自定义 SMTP 后才能启用（生产上线检查项）。一期选型：邮箱验证用验证码或关闭验证，二者必选其一（§6.4）。

## 8. 数据设计

| 数据 | 存储 | 说明 |
| --- | --- | --- |
| 用户、会话、凭据哈希 | Neon `neon_auth` schema（托管管理） | 前端不建表、不迁移、不直连 SQL；需要查用户时走托管 API/SDK |
| 会话恢复 | SDK 会话（cookie/token 由 SDK 管） | 前端只调用 `getSession()`/会话 hook，不自存手动 token 结构；登出只结束浏览器会话，已签发 JWT 不立即撤销（15 分钟过期模型，实现期无需处理） |
| 登录 UI 偏好（记住的邮箱等） | `localStorage`，键名加 `oncesaid-auth-*` 前缀 | 与现有 `rspress-theme-appearance` 隔离；不存密码、不存 token 明文副本 |
| 应用侧用户资料 | 一期无（用户资料取托管侧 `user`：`email/name/image`） | 昵称分组、头像上传为未来需求，另行系分 |

## 9. 安全设计

| 威胁 | 对策 |
| --- | --- |
| 静态站门控可被绕过（改前端状态直达 `/admin`） | **固有局限，显式接受**：门控仅作体验分流。文档站无敏感数据时可接受；将来若 /admin 挂真实数据接口，接口必须在服务端校验会话（401 拒绝），不能依赖页面门控 |
| 开放重定向（伪造 `redirect` 跳外站） | `redirect` 仅允许站内相对路径（§6.2）；Neon 侧 trusted domain 二次校验 |
| 账号枚举（区分邮箱不存在/密码错误） | 登录失败统一文案（FR-02）；注册重复邮箱是否提示按托管侧默认行为（§6.5 已定映射，如需防枚举改为统一话术，实现期确认） |
| 密码在前端明文留存 | 只走 HTTPS 提交托管侧；前端不缓存、不打日志、不进任何 storage |
| OAuth secret 泄露 | secret 只在 Neon 托管侧；前端仅 Auth URL 等公开配置 |
| 第三方 cookie 限制下 OAuth popup 失败 | 使用 SDK 的 iframe/verifier 原生流程，不自实现；Safari 等环境验证覆盖（§11） |
| XSS 相关会话窃取 | 不引入额外脚本源；React 默认转义；不新增 `dangerouslySetInnerHTML` 路径 |

## 10. 部署设计

1. **构建**：`pnpm docs:build` 前由 CI 注入 `VITE_NEON_AUTH_URL`；本地 `pnpm docs:dev` 经 `.env` 注入（不进 git，仓库只提交 `.env.example` 占位——若仓库已有 env 约定则跟随其约定）。
2. **域名**：生产 origin `https://someoneoncesaid.github.io`（以实际 Pages 域名核定）先加进 trusted domains 再发版；预发/预览域名同理逐个添加。
3. **base 前缀**：GitHub Pages 构建 `DOCS_BASE=/ui/`，所有登录页跳转、OAuth `callbackURL` 均按最终拼装路径验证，本地无 base 环境亦要能跑通。
4. **发版顺序**：先配 Neon（Auth 开通 + 域名 + OAuth App），再合前端 + CI 注入变量，避免页面上线但登录不可用。
5. **回滚**：前端回滚单个提交即可；若仅需摘除登录入口，清掉公开 env 变量后前端自动降级（NFR-04）。

## 11. 测试与验收

### 11.1 功能验收清单

- [ ] 新用户注册成功（或按 §6.4 进入验证视图并能完成验证）
- [ ] 登出后用同一账号重新登录成功
- [ ] 登录后刷新页面，会话仍在（`getSession` 恢复）
- [ ] 未登录打开 `/admin` 被重定向到 `/login?redirect=...`，登录后回到 `/admin`
- [ ] 密码错误显示「邮箱或密码不正确」，非笼统网络错误
- [ ] `/forgot-password` 在未登录下可打开并发出重置邮件/验证码
- [ ] 未配置 Auth env 时公开页正常、登录入口给出不可用提示而非白屏
- [ ] GitHub 登录在生产域名跑通一次完整授权回调

### 11.2 兼容与体验检查

- [ ] 移动端导航菜单内登录态可见；窄屏登录页单列不横向滚动
- [ ] light/dark 两态三级文字均可读；键盘 Tab 可达，焦点环可见，Esc 可关菜单
- [ ] `prefers-reduced-motion` 下登录区不残留位移/缩放动画残余
- [ ] Safari 下社交登录 popup/verifier 流程可用（不守则记录在风险项）

### 11.3 回归

现有文档构建与主题切换不受影响（`pnpm docs:build` 通过、首页/`/components/`/`/admin` 演示功能不变）。新增逻辑只走 `afterRightNavItems` 插槽与新增路由，不动包内组件。

## 12. 风险与待确认

| 编号 | 事项 | 影响 | 需拍板内容 |
| --- | --- | --- | --- |
| Q1 | 门控范围 | 决定守卫清单与文案 | 仅 `/admin`（推荐）／将来含私有文档时扩大 |
| Q2 | 登录/注册与验证策略 | 决定页面结构与 SMTP 要求 | `/login`+`/signup` 独立页或同页切换；验证关／验证码／链接三选一 |
| Q3 | Neon 项目现状 | 决定 P0 是否先走 Mock | 是否已有 AWS 区 Neon 项目、能否开 Auth；无则先 A 后 B |
| Q4 | 登录方式优先级 | 决定首发工作量 | 邮箱密码 + GitHub（推荐）／是否一期加 Google |
| Q5 |「记住我」语义 | 决定会话预期 | 托管会话默认保持即可，一期不做 UI 承诺（推荐省略该项） |

主要风险：Neon 项目区域/网络限制导致 Auth 不可开通（缓解：提前核对 §7.3 第 1 条）；GitHub Pages 域名未先加白致登录全灭（缓解：发版顺序 §10.4）；生产邮件链接不可达（缓解：默认关验证或验证码）。

## 13. 里程碑

| 阶段 | 内容 | 产出 |
| --- | --- | --- |
| P0 | Mock 适配器 + 登录/注册 UI + 导航登录态 + `/admin` 门控（接口同 §6.1） | 可演示的登录体验闭环 |
| P1 | Neon 开通（Auth、域名、邮箱密码）+ 切换正式适配器 | 真实账号可用 |
| P2 | GitHub OAuth（自有 App）+ 忘记密码全流程 + 生产域名验证 | 面向公众正式可用 |

## 附录 A：关键参考

- Neon Auth 官方快速开始（React）与生产检查清单：https://neon.com/docs/auth/quick-start/react 、 https://neon.com/docs/auth/production-checklist.md
- Trusted domains 与 OAuth 回调配置：https://neon.com/docs/auth/guides/configure-domains.md 、 https://neon.com/docs/auth/guides/setup-oauth.md
- 本站视觉契约：`DESIGN.md`（令牌、间距、控件尺寸、焦点规则）与 `VISUAL_GUIDELINES.md`

## 附录 B：变更记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| v0.1 | 2026-12-10 | 初稿：现状、方案选型（B 为推荐）、总体/详细设计、部署与验收清单；§12 待评审拍板 |
