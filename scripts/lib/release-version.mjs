/**
 * 发布版本计算：
 * - 正式版（latest）：取已发布的最新正式版 patch + 1；
 *   如果 package.json 里的版本更高（手动升了 minor/major），则使用 package.json 的版本；
 *   由 tag 触发时以 tag 版本为准（已发布则跳过）。
 * - beta：基于 package.json 的核心版本，取已发布的最大 `-beta.N` 再加 1；
 *   package.json 里手写了更大的 beta 号时使用手写值。
 */

export function parseVersion(version) {
  const match =
    /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(
      version
    )
  if (!match) {
    return null
  }
  const major = Number(match[1])
  const minor = Number(match[2])
  const patch = Number(match[3])
  return {
    major,
    minor,
    patch,
    prerelease: match[4] ?? "",
    core: `${major}.${minor}.${patch}`,
  }
}

export function compareCore(a, b) {
  const left = parseVersion(a)
  const right = parseVersion(b)
  if (!left || !right) {
    throw new Error(`无法比较版本：${a} / ${b}`)
  }
  return left.major - right.major || left.minor - right.minor || left.patch - right.patch
}

export function maxVersion(versions) {
  return versions.reduce(
    (max, version) => (max === null || compareCore(version, max) > 0 ? version : max),
    null
  )
}

export function bumpPatch(version) {
  const parsed = parseVersion(version)
  if (!parsed) {
    throw new Error(`无法解析版本：${version}`)
  }
  return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`
}

export function latestStableVersion(versions) {
  return maxVersion(versions.filter((version) => !version.includes("-")))
}

export function resolveStableVersion({
  currentVersion,
  publishedVersions,
  tagVersion = "",
}) {
  if (tagVersion) {
    const tagged = parseVersion(tagVersion)
    if (!tagged) {
      throw new Error(`tag 版本 ${tagVersion} 不是合法的 semver`)
    }
    if (tagged.prerelease) {
      throw new Error(`latest 通道不能发布预发布 tag ${tagVersion}`)
    }
    if (publishedVersions.includes(tagVersion)) {
      return tagVersion
    }
    const latest = latestStableVersion(publishedVersions)
    if (latest && compareCore(tagVersion, latest) <= 0) {
      throw new Error(`tag 版本 ${tagVersion} 不高于已发布的最新正式版 ${latest}`)
    }
    return tagVersion
  }

  const current = parseVersion(currentVersion)
  if (!current) {
    throw new Error(`无法解析 package.json 版本 ${currentVersion}`)
  }
  if (current.prerelease) {
    throw new Error(
      `latest 通道不能发布预发布版本 ${currentVersion}；请使用正式版本号，或选择 beta 通道`
    )
  }

  const latest = latestStableVersion(publishedVersions)
  if (!latest) {
    return currentVersion
  }
  return compareCore(currentVersion, latest) > 0
    ? currentVersion
    : bumpPatch(latest)
}

export function resolveBetaVersion({ currentVersion, publishedVersions }) {
  const current = parseVersion(currentVersion)
  if (!current) {
    throw new Error(`无法解析 package.json 版本 ${currentVersion}`)
  }

  const base = current.core
  const pattern = new RegExp(`^${escapeRegExp(base)}-beta\\.(\\d+)$`)
  let latestBeta = 0
  for (const version of publishedVersions) {
    const match = pattern.exec(version)
    if (match) {
      latestBeta = Math.max(latestBeta, Number(match[1]))
    }
  }

  let currentBeta = 0
  const manual = /^beta\.(\d+)$/.exec(current.prerelease)
  if (manual) {
    currentBeta = Number(manual[1])
  }

  return `${base}-beta.${Math.max(latestBeta + 1, currentBeta)}`
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
