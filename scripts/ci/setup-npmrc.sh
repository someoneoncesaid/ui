#!/usr/bin/env bash
# 生成发布用的 npm 认证配置（GitHub Actions 和本地都可使用）。
#
# 必填：
#   NPM_REGISTRY  云效 Packages 的 npm 仓库地址，例如
#                 https://packages.aliyun.com/<企业ID>/npm/<仓库名>/
#
# 二选一：
#   NPM_TOKEN     registry 访问令牌（推荐，优先使用）
#   NPM_USERNAME  云效仓库账号
#   NPM_PASSWORD  云效仓库密码
#
# 可选：
#   NPMRC_CONTENT          云效「仓库指南」下载的 .npmrc 全文；设置后直接使用，
#                          不再拼接 token 或账号密码
#   NPM_CONFIG_USERCONFIG  写入的 npmrc 路径，默认 ~/.npmrc
#
# 云效「仓库指南」里可以直接查看仓库账号和密码，也可以下载现成的 .npmrc。
# 本脚本不会打印密码或令牌；默认会覆盖 ~/.npmrc，本地验证请用
# NPM_CONFIG_USERCONFIG 指向临时文件。
set -euo pipefail

if [ -z "${NPM_REGISTRY:-}" ]; then
  echo "错误：缺少 NPM_REGISTRY（云效 npm 仓库地址）" >&2
  exit 1
fi

# 统一为以 / 结尾，避免 npm 匹配认证作用域时出现差异。
registry="${NPM_REGISTRY%/}/"

# 从 registry 推导 .npmrc 的认证作用域，例如：
# https://packages.aliyun.com/123/npm/repo/ -> //packages.aliyun.com/123/npm/repo/
auth_key="$(NPM_REGISTRY="$registry" node -e '
  const url = new URL(process.env.NPM_REGISTRY)
  const pathname = url.pathname.replace(/\/+$/, "")
  console.log(`//${url.host}${pathname}/`)
')"

npmrc="${NPM_CONFIG_USERCONFIG:-$HOME/.npmrc}"
mkdir -p "$(dirname "$npmrc")"
umask 077

# 最省事也最不容易出错的方式：直接使用云效仓库指南生成的 .npmrc。
if [ -n "${NPMRC_CONTENT:-}" ]; then
  printf '%s\n' "$NPMRC_CONTENT" | tr -d '\r' > "$npmrc"
  chmod 600 "$npmrc"
  echo "npmrc 已从 NPMRC_CONTENT 写入 ${npmrc}"
  exit 0
fi

if [ -n "${NPM_TOKEN:-}" ]; then
  auth_entry="${auth_key}:_authToken=${NPM_TOKEN}"
elif [ -n "${NPM_USERNAME:-}" ] && [ -n "${NPM_PASSWORD:-}" ]; then
  # 云效 npm 仓库使用仓库账号 + 密码，.npmrc 的 _auth 是 base64(user:password)。
  encoded="$(printf '%s:%s' "$NPM_USERNAME" "$NPM_PASSWORD" | base64 | tr -d '\n')"
  auth_entry="${auth_key}:_auth=${encoded}"
else
  echo "错误：请设置 NPM_TOKEN，或同时设置 NPM_USERNAME 和 NPM_PASSWORD" >&2
  exit 1
fi

{
  echo "registry=${registry}"
  echo "$auth_entry"
} > "$npmrc"

chmod 600 "$npmrc"
echo "npmrc 已写入 ${npmrc}（registry=${registry}）"
