# 发布 npm 包到阿里云效 Packages

仓库通过 GitHub Actions 流水线 `.github/workflows/publish-npm.yml` 构建并发布
`@oncesaid/ui`、`@oncesaid/filter-bar` 与 `@oncesaid/rspress-plugin` 到阿里云效制品仓库 Packages 的 npm 仓库。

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

## 发布流程

1. 修改需要发布的包的 `version`（`packages/ui/package.json` 或
   `packages/oncesaid-ui-rspress-plugin/package.json`）。版本没变的包会自动跳过。
2. 提交并推送到 `main`。
3. 打 tag 并推送：

   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```

4. GitHub Actions 会依次执行：安装依赖 → `pnpm test` → `pnpm build` →
   写入 npm 认证 → 发布版本尚未存在的包。

也可以在 **Actions → Publish npm packages to Yunxiao → Run workflow** 手动触发。
重复运行是安全的：脚本先用 `npm view` 检查版本，已存在的版本会跳过。

## 流水线做了什么

- 只有 `v*` tag 或手动触发才会发布，普通 push 不会发布。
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
# 如果本机默认 registry 指向云效且缺少公共依赖，安装时临时指定：
# pnpm install --registry=https://registry.npmjs.org/

export NPM_REGISTRY="https://<云效 registry 域名>/<路径>/"
export NPM_USERNAME="<仓库账号>"
export NPM_PASSWORD="<仓库密码>"
# 或者 export NPM_TOKEN="<令牌>"

bash scripts/ci/setup-npmrc.sh
node scripts/publish-yunxiao.mjs
```

只想确认打包内容而不真正发布时，可以在任一包目录运行：

```bash
pnpm pack --dry-run
```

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
