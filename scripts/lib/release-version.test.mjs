import assert from "node:assert/strict"
import test from "node:test"
import {
  bumpPatch,
  compareCore,
  latestStableVersion,
  resolveBetaVersion,
  resolveStableVersion,
} from "./release-version.mjs"

test("stable: first release uses package.json version", () => {
  assert.equal(
    resolveStableVersion({ currentVersion: "0.1.0", publishedVersions: [] }),
    "0.1.0"
  )
})

test("stable: increments patch when package version is not ahead", () => {
  assert.equal(
    resolveStableVersion({
      currentVersion: "0.1.0",
      publishedVersions: ["0.1.0"],
    }),
    "0.1.1"
  )
})

test("stable: respects a manual minor bump", () => {
  assert.equal(
    resolveStableVersion({
      currentVersion: "0.2.0",
      publishedVersions: ["0.1.3"],
    }),
    "0.2.0"
  )
})

test("stable: increments from the latest published version when package is stale", () => {
  assert.equal(
    resolveStableVersion({
      currentVersion: "0.1.0",
      publishedVersions: ["0.1.5"],
    }),
    "0.1.6"
  )
})

test("stable: tag version wins and is idempotent", () => {
  assert.equal(
    resolveStableVersion({
      currentVersion: "0.1.0",
      publishedVersions: ["0.1.0"],
      tagVersion: "0.1.1",
    }),
    "0.1.1"
  )
  assert.equal(
    resolveStableVersion({
      currentVersion: "0.1.0",
      publishedVersions: ["0.1.1"],
      tagVersion: "0.1.1",
    }),
    "0.1.1"
  )
})

test("stable: rejects a tag that is not newer than latest", () => {
  assert.throws(
    () =>
      resolveStableVersion({
        currentVersion: "0.1.0",
        publishedVersions: ["0.2.0"],
        tagVersion: "0.1.5",
      }),
    /不高于/
  )
})

test("stable: rejects prerelease versions on latest", () => {
  assert.throws(
    () =>
      resolveStableVersion({
        currentVersion: "0.1.0-beta.1",
        publishedVersions: [],
      }),
    /latest/
  )
})

test("beta: starts at 1 and increments", () => {
  assert.equal(
    resolveBetaVersion({ currentVersion: "0.1.0", publishedVersions: [] }),
    "0.1.0-beta.1"
  )
  assert.equal(
    resolveBetaVersion({
      currentVersion: "0.1.0",
      publishedVersions: ["0.1.0-beta.1", "0.1.0-beta.2"],
    }),
    "0.1.0-beta.3"
  )
})

test("beta: respects a manually larger beta number", () => {
  assert.equal(
    resolveBetaVersion({
      currentVersion: "0.1.0-beta.5",
      publishedVersions: ["0.1.0-beta.2"],
    }),
    "0.1.0-beta.5"
  )
})

test("beta: a new base version restarts at 1", () => {
  assert.equal(
    resolveBetaVersion({
      currentVersion: "0.2.0",
      publishedVersions: ["0.1.0-beta.9"],
    }),
    "0.2.0-beta.1"
  )
})

test("helpers", () => {
  assert.equal(bumpPatch("1.2.9"), "1.2.10")
  assert.equal(compareCore("1.2.0", "1.10.0"), -8)
  assert.equal(latestStableVersion(["1.0.0", "2.0.0-beta.1", "1.2.0"]), "1.2.0")
})
