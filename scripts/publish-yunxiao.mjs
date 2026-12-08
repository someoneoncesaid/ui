#!/usr/bin/env node
/**
 * 把 packages/* 下所有非 private 的包发布到云效 Packages（或任何 npm registry）。
 *
 * 使用前先构建，并配置好认证：
 *   pnpm build
 *   NPM_REGISTRY=... NPM_USERNAME=... NPM_PASSWORD=... bash scripts/ci/setup-npmrc.sh
 *   node scripts/publish-yunxiao.mjs
 *
 * 版本规则：
 *   - 正式版：已发布的最新正式版 patch + 1；package.json 更高时用 package.json 的版本；
 *   - tag 触发时以 tag 版本为准，已存在则跳过；
 *   - beta：基于 package.json 的核心版本，-beta.N 从已发布的最大值继续自增；
 *   - 临时改写的 package.json 会在发布后恢复。
 *
 * 已存在的版本会被跳过，因此重复运行是安全的。
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath } from "node:url"
import { resolveBetaVersion, resolveStableVersion } from "./lib/release-version.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const packagesDir = path.join(root, "packages")
const registry = process.env.NPM_REGISTRY
const distTag = process.env.NPM_DIST_TAG || "latest"
const dryRun = process.env.DRY_RUN === "1"
const beta = process.env.NPM_BETA === "1"
const tagVersion = process.env.NPM_TAG_VERSION || ""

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

function fetchPublishedVersions(name) {
  const result = spawnSync(
    "npm",
    ["view", name, "versions", "--json", "--registry", registry],
    { cwd: root, encoding: "utf8", env: process.env }
  )

  if (result.status === 0) {
    const raw = result.stdout.trim()
    if (!raw) {
      return []
    }
    try {
      const value = JSON.parse(raw)
      if (Array.isArray(value)) {
        return value
      }
      return typeof value === "string" ? [value] : []
    } catch {
      return []
    }
  }

  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.toLowerCase()
  if (output.includes("e404") || output.includes("not found") || output.includes("404")) {
    return []
  }

  throw new Error(
    `获取 ${name} 已发布版本失败：\n${result.stderr || result.stdout}`
  )
}

function resolveVersion(pkg, publishedVersions) {
  if (beta) {
    return resolveBetaVersion({
      currentVersion: pkg.version,
      publishedVersions,
    })
  }
  if (distTag === "latest") {
    return resolveStableVersion({
      currentVersion: pkg.version,
      publishedVersions,
      tagVersion,
    })
  }
  return pkg.version
}

let published = 0
let skipped = 0

for (const pkg of packages) {
  if (!existsSync(path.join(pkg.dir, "dist"))) {
    console.error(`错误：${pkg.name} 还没有 dist，请先运行 pnpm build`)
    process.exit(1)
  }

  let version = pkg.version
  let modified = false
  let failure = null

  try {
    const publishedVersions = fetchPublishedVersions(pkg.name)
    version = resolveVersion(pkg, publishedVersions)
    modified = version !== pkg.version

    if (modified) {
      console.log(`${beta ? "Beta" : "正式"}版本：${pkg.name}@${pkg.version} -> ${version}`)
      writeFileSync(
        pkg.file,
        `${JSON.stringify({ ...pkg.data, version }, null, 2)}\n`
      )
    }

    if (publishedVersions.includes(version)) {
      console.log(`跳过 ${pkg.name}@${version}：该版本已存在`)
      skipped += 1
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
    // 无论成功失败都恢复 package.json，避免把临时版本留在工作区。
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
