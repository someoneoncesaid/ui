#!/usr/bin/env node
/**
 * 把 packages/* 下所有非 private 的包发布到云效 Packages（或任何 npm registry）。
 *
 * 使用前先构建，并配置好认证：
 *   pnpm build
 *   NPM_REGISTRY=... NPM_USERNAME=... NPM_PASSWORD=... bash scripts/ci/setup-npmrc.sh
 *   node scripts/publish-yunxiao.mjs
 *
 * 发布通道：
 *   - 默认发布 package.json 里的版本；
 *   - NPM_BETA=1 时，若版本还不是预发布版本，会临时改成
 *     <version>-beta.<NPM_BETA_ID> 再发布，发布后恢复 package.json。
 *
 * 已存在的版本会被跳过，因此重复运行是安全的。
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const packagesDir = path.join(root, "packages")
const registry = process.env.NPM_REGISTRY
const distTag = process.env.NPM_DIST_TAG || "latest"
const dryRun = process.env.DRY_RUN === "1"
const beta = process.env.NPM_BETA === "1"
const betaId = String(
  process.env.NPM_BETA_ID || process.env.GITHUB_RUN_NUMBER || Date.now()
).replace(/[^0-9A-Za-z.-]/g, "-")

if (!registry) {
  console.error("错误：缺少 NPM_REGISTRY（云效 npm 仓库地址）")
  process.exit(1)
}

const packages = readdirSync(packagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => path.join(packagesDir, entry.name, "package.json"))
  .filter((file) => existsSync(file))
  .map((file) => {
    const raw = readFileSync(file, "utf8")
    const data = JSON.parse(raw)
    return {
      file,
      dir: path.dirname(file),
      raw,
      data,
      name: data.name,
      version: data.version,
      isPrivate: data.private === true,
    }
  })
  .filter((pkg) => !pkg.isPrivate && pkg.name && pkg.version)

if (packages.length === 0) {
  console.log("没有找到可发布的包（packages/* 都是 private 或缺少 name/version）")
  process.exit(0)
}

function toBetaVersion(version) {
  const base = version.split("+")[0]
  return base.includes("-") ? version : `${base}-beta.${betaId}`
}

function versionExists({ name, version }) {
  const result = spawnSync(
    "npm",
    ["view", `${name}@${version}`, "version", "--json", "--registry", registry],
    { cwd: root, encoding: "utf8", env: process.env }
  )

  if (result.status === 0) {
    const raw = result.stdout.trim()
    if (!raw) {
      return false
    }
    try {
      const value = JSON.parse(raw)
      return value !== null && value !== undefined && value !== ""
    } catch {
      return true
    }
  }

  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.toLowerCase()
  if (output.includes("e404") || output.includes("not found") || output.includes("404")) {
    return false
  }

  throw new Error(
    `检查 ${name}@${version} 是否已发布失败：\n${result.stderr || result.stdout}`
  )
}

let published = 0
let skipped = 0

for (const pkg of packages) {
  if (!existsSync(path.join(pkg.dir, "dist"))) {
    console.error(`错误：${pkg.name} 还没有 dist，请先运行 pnpm build`)
    process.exit(1)
  }

  const version = beta ? toBetaVersion(pkg.version) : pkg.version
  const modified = version !== pkg.version

  if (modified) {
    console.log(`Beta 版本：${pkg.name}@${pkg.version} -> ${version}`)
    writeFileSync(
      pkg.file,
      `${JSON.stringify({ ...pkg.data, version }, null, 2)}\n`
    )
  }

  let failure = null

  try {
    if (versionExists({ name: pkg.name, version })) {
      console.log(`跳过 ${pkg.name}@${version}：该版本已存在`)
      skipped += 1
    } else if (!beta && distTag === "latest" && version.includes("-")) {
      failure =
        `错误：latest 通道不能发布预发布版本 ${pkg.name}@${version}。` +
        "请在 main 上使用正式版本号，或选择 beta 通道。"
    } else {
      console.log(
        `${dryRun ? "[dry-run] " : ""}发布 ${pkg.name}@${version} -> ${registry}（tag: ${distTag}）`
      )
      const publishArgs = [
        "--filter",
        pkg.name,
        "publish",
        "--no-git-checks",
        "--tag",
        distTag,
        "--registry",
        registry,
      ]
      if (dryRun) {
        publishArgs.push("--dry-run")
      }

      const result = spawnSync("pnpm", publishArgs, {
        cwd: root,
        stdio: "inherit",
        env: process.env,
      })

      if (result.status !== 0) {
        failure = `发布 ${pkg.name} 失败（退出码 ${result.status ?? "unknown"}）`
      } else {
        published += 1
      }
    }
  } catch (error) {
    failure = error.message
  } finally {
    // 无论成功失败都恢复 package.json，避免把临时 beta 版本留在工作区。
    if (modified) {
      writeFileSync(pkg.file, pkg.raw)
    }
  }

  if (failure) {
    console.error(failure)
    process.exit(1)
  }
}

if (dryRun) {
  console.log(`dry-run 完成：可发布 ${published} 个，跳过 ${skipped} 个。`)
} else {
  console.log(`完成：发布 ${published} 个，跳过 ${skipped} 个。`)
}
