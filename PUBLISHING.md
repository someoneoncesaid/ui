# 发布 npm 包到阿里云效 Packages

仓库通过 GitHub Actions 流水线 `.github/workflows/publish-npm.yml` 构建并发布
`packages/*` 下所有非 private 的包（当前为 `@oncesaid/ui`、`@oncesaid/filter-bar` 与
`@oncesaid/rspress-plugin`）到阿里云效制品仓库 Packages 的 npm 仓库。

## 一次性准备

### 1. 在云效创建 npm 仓库

1. 打开 [云效 Packages](https://packages.aliyun.com/)，进入目标企业。
2. 新建制品仓库，类型选 **Npm**。
3. 仓库模式建议选 **Hybrid**：既能存放私有包，也能代理 npmjs，消费方只配一个 registry 即可。
4. 公开性按需选择。在云效侧，包的可见性由仓库公开性决定；
   `publishConfig.access` 主要影响 npmjs 等公共 registry。
5. 创建后进入仓库的 **仓库指南**，复制完整的 registry 地址和仓库账号/密码。
   地址可能形如 `https://packages.aliyun.com/<企业ID>/npm/<仓库名>/`，也可能
   是企业专属域名，请以仓库指南显示的地址为准：

   ```text
   https://<云效 registry 域名>/<路径>/
   ```

   仓库指南也可以直接下载现成的 `.npmrc`，里面的地址和认证信息与下面一致。

### 2. 配置 GitHub Secrets

在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中添加：

| Secret | 是否必填 | 说明 |
| --- | --- | --- |
| `YUNXIAO_NPM_REGISTRY` | 必填 | 云效 npm 仓库完整地址，建议保留结尾的 `/` |
| `YUNXIAO_NPMRC` | 推荐 | 云效「仓库指南」下载的 `.npmrc` 全文；配置后直接使用，最省事 |
| `YUNXIAO_NPM_TOKEN` | 可选 | registry 访问令牌，优先级低于 `YUNXIAO_NPMRC` |
| `YUNXIAO_NPM_USERNAME` | 可选 | 云效仓库账号 |
| `YUNXIAO_NPM_PASSWORD` | 可选 | 云效仓库密码，需与账号一起配置 |

最稳妥的方式是把云效「仓库指南」里下载的 `.npmrc` 全文贴进 `YUNXIAO_NPMRC`。
也可以只配置 `YUNXIAO_NPM_TOKEN`：在已经能正常发布的机器上，查看 `~/.npmrc`
中对应 registry 的 `_authToken`，或者按仓库指南执行一次 `npm login` 后复制生成的
`.npmrc`。没有令牌时才会退回使用仓库账号 + 密码。流水线不会把密码或令牌输出到日志。

## 发布通道与版本规则

流水线根据触发来源选择发布通道（npm dist-tag），并按下面的规则自动计算版本：

| 触发来源 | dist-tag | 版本规则 |
| --- | --- | --- |
| `main` 手动运行（`auto`） | `latest` | 已发布的最新正式版 patch + 1 |
| tag `v1.2.3` | `latest` | 固定发布 `1.2.3`；已存在则跳过 |
| 其他分支手动运行（`auto`） | `beta` | `<package.json 核心版本>-beta.N`，N 从 1 自增 |
| 手动选 `latest` | `latest` | 同 `main` 手动运行 |
| 手动选 `beta` | `beta` | 同其他分支 |
| 手动选 `next` | `next` | `package.json` 原版本 |

### 正式版

- `main` 上手动运行：从云效查询已发布的最新正式版，自动把 patch 加 1。
  例如最新是 `0.1.0`，下一次发布 `0.1.1`，再下一次 `0.1.2`。
- 如果 `package.json` 里的版本比最新正式版更高（例如手动升到了 `0.2.0`），
  则使用 `package.json` 的版本，方便发布 minor / major。
- 通过 tag 发布时以 tag 为准：`git tag v0.1.3 && git push origin v0.1.3`
  会发布 `0.1.3`。tag 版本必须高于最新正式版；重复推送同一个 tag 会跳过已发布版本。

### Beta 版

- 其他分支默认发布 beta，版本基于 `package.json` 的核心版本，
  例如 `0.1.0` 依次发布 `0.1.0-beta.1`、`0.1.0-beta.2`……
- 如果 `package.json` 里手写了更大的 beta 号（如 `0.1.0-beta.5`），使用手写值。
- 想把 beta 基线提到下一个版本，把 `package.json` 的版本改成 `0.1.1`，
  下一次 beta 就是 `0.1.1-beta.1`。
- beta 发布只会临时改写 `package.json`，发布后恢复；不会占用正式版本号。

手动触发时可以同时选择分支和发布通道；`auto` 表示按上面的规则判断。
每次手动运行都会生成一个新版本；tag 重复运行只会在版本尚未发布时发布。

## 发布流程

### 正式版：main 手动运行（自动 patch）

1. 打开 **Actions → Publish npm packages to Yunxiao → Run workflow**。
2. 选择 `main` 分支，发布通道保持 `auto`。
3. 流水线会发布下一个 patch 版本，例如 `0.1.0` → `0.1.1`。

需要发 minor / major 时，先在 `main` 上把 `package.json` 的版本改成目标版本
（例如 `0.2.0`），再手动运行。

### 正式版：tag 指定版本

1. 在 `main` 上确认要发布的版本，打 tag 并推送：

   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```

2. tag 版本必须高于云效上的最新正式版；否则流水线会报错。
3. 同一个 tag 重复运行会跳过已发布版本。

### Beta 版（其他分支）

1. 把功能分支推到远端。
2. 打开 **Actions → Publish npm packages to Yunxiao → Run workflow**，
   选择该分支，发布通道保持 `auto`。
3. 流水线会以 `beta` 发布，版本自动变成 `<core>-beta.N`，安装时使用：

   ```bash
   pnpm add @oncesaid/ui@beta
   ```

当前流水线不会在普通分支 push 时自动触发；如果希望每次 push 都发 beta，可以在
[`publish-npm.yml`](.github/workflows/publish-npm.yml) 的 `on.push` 下增加对应的
`branches` 配置。

## 流水线做了什么

- 只有 `v*` tag 或手动触发才会发布，普通 push 不会发布。
- `main` 分支和 tag 走 `latest`；其他分支默认走 `beta`。
- 正式版自动 patch 自增；tag 使用 tag 版本；beta 的 `-beta.N` 自动自增。
- 版本计算在 [release-version.mjs](scripts/lib/release-version.mjs)，对应测试为
  `pnpm test:publish`。
- `scripts/ci/setup-npmrc.sh` 根据 `NPM_REGISTRY` 和环境变量生成 `~/.npmrc`：
  - 有 `NPMRC_CONTENT` 时直接使用云效生成的 `.npmrc`；
  - 否则有 `NPM_TOKEN` 时写 `_authToken`；
  - 否则用仓库账号密码生成 `_auth`（base64）。
- `scripts/publish-yunxiao.mjs` 遍历 `packages/*`，跳过 `private` 包，
  对每个包执行 `pnpm publish --no-git-checks`。
- `docs-site` 是私有 workspace，不会被发布。

## 本地验证发布

```bash
pnpm install
pnpm build
pnpm test:publish
# 如果本机默认 registry 指向云效且缺少公共依赖，安装时临时指定：
# pnpm install --registry=https://registry.npmjs.org/

export NPM_REGISTRY="https://<云效 registry 域名>/<路径>/"
export NPM_USERNAME="<仓库账号>"
export NPM_PASSWORD="<仓库密码>"
# 或者 export NPM_TOKEN="<令牌>"

# 本地验证时写到临时文件，避免覆盖自己的 ~/.npmrc
export NPM_CONFIG_USERCONFIG="${TMPDIR:-/tmp}/yunxiao-npmrc"
bash scripts/ci/setup-npmrc.sh

# 正式版：自动 patch 自增
DRY_RUN=1 NPM_DIST_TAG=latest node scripts/publish-yunxiao.mjs

# 模拟 tag 指定版本
DRY_RUN=1 NPM_DIST_TAG=latest NPM_TAG_VERSION=0.1.1 \
  node scripts/publish-yunxiao.mjs

# beta：-beta.N 自增
DRY_RUN=1 NPM_DIST_TAG=beta NPM_BETA=1 node scripts/publish-yunxiao.mjs

# 确认版本号无误后，去掉 DRY_RUN=1 真正发布
node scripts/publish-yunxiao.mjs

rm -f "$NPM_CONFIG_USERCONFIG"
```

环境准备好后，也可以直接用 `pnpm publish:packages`（会先执行 `pnpm build` 再发布）。

只想确认打包和版本检查而不真正发布时：

```bash
DRY_RUN=1 node scripts/publish-yunxiao.mjs
```

也可以进入任一包目录运行 `pnpm pack --dry-run` 查看打包内容。

## 在其他项目中使用

包都带 `@oncesaid` 作用域，消费方可以只把该作用域指向云效，不影响其他依赖：

```ini
# 消费方项目根目录的 .npmrc（地址以云效仓库指南为准）
@oncesaid:registry=https://<云效 registry 域名>/<路径>/
//<云效 registry 域名>/<路径>/:_authToken=<令牌或 base64(账号:密码)>
```

然后正常安装：

```bash
pnpm add @oncesaid/ui
```

如果云效仓库是 Hybrid 模式，也可以把整个 `registry` 指向云效，统一代理 npmjs。

## 常见问题

- **401 / 403**：确认 registry 地址完整、结尾斜杠一致，账号密码或令牌有效，
  且当前账号是仓库成员。
- **E404**：发布时出现通常是该版本已存在；先确认 `package.json` 里的版本是否已 bump。
  安装时出现则检查 `.npmrc` 的作用域路径是否与仓库地址一致。
- **workflow 没触发**：tag 需要匹配 `v*`，并且要用 `git push origin <tag>` 推送 tag，
  只 push 提交不会触发。
- **`pnpm install --frozen-lockfile` 失败**：本地运行一次 `pnpm install`，
  提交更新后的 `pnpm-lock.yaml`。
- **想发到 npmjs**：删除 `YUNXIAO_NPMRC`，把 `YUNXIAO_NPM_REGISTRY` 改为
  `https://registry.npmjs.org/`，`YUNXIAO_NPM_TOKEN` 换成 npm 的 automation token
  即可；三个包已设置 `publishConfig.access: public`。
