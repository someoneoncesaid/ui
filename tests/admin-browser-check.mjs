import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const url =
  process.env.THEME_TEST_URL ??
  "http://127.0.0.1:8019/~demos/docs-admin-demo-admin-demo/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-admin-"))
const downloads = path.join(profile, "downloads")
fs.mkdirSync(downloads)
fs.mkdirSync("shots", { recursive: true })
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" },
)
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let socket
let sessionId
let nextId = 0
const pending = new Map()
const browserErrors = []
const completed = []

async function waitFor(check, label, timeout = 15000) {
  const started = Date.now()
  let last
  while (Date.now() - started < timeout) {
    try {
      const value = await check()
      if (value) return value
    } catch (error) {
      last = error
    }
    await pause(80)
  }
  throw new Error(
    `Timed out waiting for ${label}${last ? `: ${last.message}` : ""}`,
  )
}

function send(method, params = {}, targetSession = sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++nextId
    pending.set(id, { resolve, reject })
    socket.send(
      JSON.stringify({
        id,
        method,
        params,
        ...(targetSession ? { sessionId: targetSession } : {}),
      }),
    )
  })
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  if (result.exceptionDetails)
    throw new Error(
      result.exceptionDetails.exception?.description ?? "Evaluation failed",
    )
  return result.result.value
}

async function press(label) {
  await waitFor(
    () =>
      evaluate(`(() => {
    // ThemeButton keeps both phases of its label animation in the DOM (one
    // aria-hidden), so match against the visible text only.
    const visibleText = (element) => {
      const clone = element.cloneNode(true)
      clone.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
      return clone.textContent.trim()
    }
    const element = [...document.querySelectorAll('button,[role="menuitem"],[role="tab"]')].find(element => element.checkVisibility() && (element.getAttribute('aria-label') === ${JSON.stringify(label)} || visibleText(element) === ${JSON.stringify(label)}))
    if (!element) return false
    element.click()
    return true
  })()`),
    label,
  )
  await pause(180)
}

async function act(label, action, args) {
  const result = await evaluate(
    `window.adminDemoAgent.act({ steps: [{ ref: ${JSON.stringify(label)}, action: ${JSON.stringify(action)}, args: ${JSON.stringify(args)} }] })`,
  )
  assert.equal(result.ok, true, `${label}: ${JSON.stringify(result.error)}`)
  await pause(100)
}

const projects = () =>
  evaluate(`JSON.parse(localStorage.getItem('themeui-admin-projects-v1'))`)
const rows = () => evaluate("document.querySelectorAll('tbody tr').length")
const visibleDialog = () =>
  evaluate(
    "[...document.querySelectorAll('[role=dialog],[role=alertdialog]')].some(element => element.checkVisibility())",
  )
async function navigate() {
  await send("Page.navigate", { url })
  await waitFor(
    () =>
      evaluate(
        "!!window.adminDemoAgent && document.querySelector('h1')?.textContent === '项目空间' && !!localStorage.getItem('themeui-admin-projects-v1')",
      ),
    "workspace",
  )
}
async function screenshot(name) {
  const result = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  })
  fs.writeFileSync(path.join("shots", name), Buffer.from(result.data, "base64"))
}

try {
  const endpoint = await waitFor(() => {
    const file = path.join(profile, "DevToolsActivePort")
    if (!fs.existsSync(file)) return null
    const [port, browserPath] = fs.readFileSync(file, "utf8").trim().split("\n")
    return { port, browserPath }
  }, "Chrome")
  socket = new WebSocket(
    `ws://127.0.0.1:${endpoint.port}${endpoint.browserPath}`,
  )
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true })
    socket.addEventListener("error", reject, { once: true })
  })
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data)
    if (message.id) {
      const request = pending.get(message.id)
      if (!request) return
      pending.delete(message.id)
      if (message.error) request.reject(new Error(message.error.message))
      else request.resolve(message.result)
    }
    if (message.method === "Runtime.exceptionThrown")
      browserErrors.push(
        message.params.exceptionDetails.exception?.description ??
          message.params.exceptionDetails.text,
      )
    if (
      message.method === "Runtime.consoleAPICalled" &&
      message.params.type === "error"
    )
      browserErrors.push(
        message.params.args
          .map((argument) => argument.value ?? argument.description)
          .join(" "),
      )
  })
  const { targetId } = await send(
    "Target.createTarget",
    { url: "about:blank" },
    null,
  )
  sessionId = (
    await send("Target.attachToTarget", { targetId, flatten: true }, null)
  ).sessionId
  await send("Page.enable")
  await send("Runtime.enable")
  await send(
    "Browser.setDownloadBehavior",
    { behavior: "allow", downloadPath: downloads },
    null,
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await navigate()
  assert.equal((await projects()).length, 12)
  assert.equal(await rows(), 6)
  await screenshot("admin-1440.png")

  const snapshot = await evaluate("window.adminDemoAgent.snapshot()")
  const controls = snapshot.filter(
    (entry) => entry.component !== "closed" && entry.component !== "more",
  )
  for (const entry of controls)
    assert.ok(
      entry.label,
      `${entry.component} ${entry.ref} has no accessible name`,
    )
  for (const label of [
    "搜索项目",
    "所属团队筛选",
    "新建项目",
    "项目状态",
    "导出列表",
  ])
    assert.ok(
      controls.some((entry) => entry.label === label),
      `${label} is missing from the agent snapshot`,
    )
  await act("搜索项目", "setValue", ["组件库"])
  assert.equal(await rows(), 1)
  await act("搜索项目", "setValue", ["不存在的验收项目"])
  assert.equal(await rows(), 0)
  await press("清除筛选")
  completed.push("agent names, search and empty state")

  await press("看板")
  assert.equal(await rows(), 0)
  await press("编辑 官网体验升级")
  await waitFor(visibleDialog, "board project editor")
  await press("取消")
  await press("列表")
  // The filter menus register as both a button and a menu in the agent
  // snapshot, so drive them like a user: open the menu, press the option.
  await press("项目状态")
  await press("进行中")
  assert.equal(await rows(), 5)
  await press("项目状态")
  await press("全部项目")
  await press("所属团队筛选")
  await press("研发团队")
  assert.equal(await rows(), 4)
  await press("所属团队筛选")
  await press("全部团队")
  await press("截止日期")
  const dates = await evaluate(
    "[...document.querySelectorAll('tbody tr')].map(row => row.cells[5].textContent)",
  )
  assert.deepEqual(dates, [...dates].sort())
  await press("下一页项目")
  await press("上一页项目")
  completed.push("status and team filters, sorting and pagination")

  await press("新建项目")
  await waitFor(visibleDialog, "project drawer")
  await act("项目名称", "setValue", ["验收测试项目"])
  await act("项目描述", "setValue", ["从组件库入口创建的项目"])
  await press("创建项目")
  await waitFor(
    async () => (await projects()).length === 13,
    "project creation",
  )
  await act("搜索项目", "setValue", ["验收测试项目"])
  await press("编辑 验收测试项目")
  await act("项目名称", "setValue", ["验收测试项目（已编辑）"])
  await press("保存修改")
  await waitFor(
    async () =>
      (await projects()).some(
        (project) => project.name === "验收测试项目（已编辑）",
      ),
    "project update",
  )
  await navigate()
  assert.ok(
    (await projects()).some(
      (project) => project.name === "验收测试项目（已编辑）",
    ),
  )
  completed.push("create, edit and persistence after reload")

  await act("搜索项目", "setValue", ["验收测试项目"])
  await press("验收测试项目（已编辑）的操作")
  await press("删除项目")
  await press("保留项目")
  assert.equal((await projects()).length, 13)
  await press("验收测试项目（已编辑）的操作")
  await press("删除项目")
  await press("确认删除")
  await waitFor(
    async () => (await projects()).length === 12,
    "project deletion",
  )
  await act("搜索项目", "setValue", [""])
  await press("Select 官网体验升级")
  await press("Select 客户服务工作台")
  await press("删除选中")
  await press("确认删除")
  await waitFor(async () => (await projects()).length === 10, "bulk deletion")
  completed.push("cancel deletion, confirm deletion and bulk selection")

  await press("导出列表")
  const csvName = await waitFor(
    () => fs.readdirSync(downloads).find((file) => file.endsWith(".csv")),
    "CSV export",
  )
  const csv = fs.readFileSync(path.join(downloads, csvName), "utf8")
  assert.match(csv, /项目名称/)
  assert.match(csv, /组件库 2.0/)
  completed.push("CSV download")

  await press("工作区概览")
  assert.equal(
    await evaluate("document.querySelector('h1').textContent"),
    "工作区概览",
  )
  await press("团队成员")
  assert.equal(
    await evaluate("document.querySelector('h1').textContent"),
    "团队成员",
  )
  await press("查看负责项目")
  assert.equal(
    await evaluate("document.querySelector('input')?.value"),
    "陈思远",
  )
  await press("工作区设置")
  await act("工作区名称", "setValue", ["验收工作区"])
  await act("每周项目摘要", "setChecked", [false])
  await press("保存设置")
  await navigate()
  const settings = await evaluate(
    "JSON.parse(localStorage.getItem('themeui-admin-projects-v1-settings'))",
  )
  assert.equal(settings.name, "验收工作区")
  assert.equal(settings.weeklyDigest, false)
  await press("查看通知")
  await waitFor(
    () =>
      evaluate(
        "document.querySelectorAll('.admin-notifications__item-row').length === 4 && document.body.textContent.includes('3 条待处理更新')",
      ),
    "notification panel",
  )
  await screenshot("admin-notifications.png")
  // Expand the first notice and mark it read from its detail panel.
  await evaluate("document.querySelector('.admin-notifications__item-row').click()")
  await press("标记已读")
  assert.equal(
    await evaluate("document.body.textContent.includes('2 条待处理更新')"),
    true,
  )
  await press("全部已读")
  assert.equal(
    await evaluate(
      "document.body.textContent.includes('4 条已读') && !document.querySelector('.admin-notifications__badge')",
    ),
    true,
  )
  await press("清除已读")
  assert.equal(
    await evaluate("document.body.textContent.includes('通知已全部处理。')"),
    true,
  )
  completed.push("overview, members, settings persistence and notifications")

  await act("切换工作区", "setValue", ["growth"])
  const growthCount = await rows()
  assert.ok(growthCount > 0 && growthCount < 6)
  await press("工作区设置")
  await act("工作区名称", "setValue", ["增长实验室"])
  await press("保存设置")
  await press("折叠侧栏")
  await navigate()
  const aside = "document.querySelector('aside')"
  await waitFor(
    () => evaluate(aside + ".getBoundingClientRect().width <= 80"),
    "collapsed icon rail restored",
  )
  assert.equal(await rows(), growthCount)
  await press("展开侧栏")
  await waitFor(
    () => evaluate(aside + ".getBoundingClientRect().width >= 200"),
    "sidebar expanded",
  )
  assert.ok(await evaluate(aside + ".innerText.includes('增长实验室')"))
  await act("切换工作区", "setValue", ["studio"])
  assert.equal(await rows(), 6)
  assert.equal((await projects()).length, 10)
  assert.ok(await evaluate(aside + ".innerText.includes('验收工作区')"))
  completed.push(
    "workspace isolation, saved names, switch and collapse persistence",
  )

  for (const width of [1024, 768, 390]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await navigate()
    const dimensions = await evaluate(
      "({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})",
    )
    assert.ok(
      dimensions.scroll <= dimensions.width + 1,
      `Horizontal overflow at ${width}px: ${JSON.stringify(dimensions)}`,
    )
    await screenshot(`admin-${width}.png`)
  }
  await press("菜单")
  await waitFor(visibleDialog, "mobile navigation")
  await press("工作区概览")
  await waitFor(async () => !(await visibleDialog()), "mobile navigation close")
  assert.equal(
    await evaluate("document.querySelector('h1').textContent"),
    "工作区概览",
  )
  await press("菜单")
  await act("切换工作区", "setValue", ["growth"])
  await waitFor(
    async () => !(await visibleDialog()),
    "mobile workspace switched",
  )
  assert.equal(await rows(), growthCount)
  completed.push("1024px, 768px, 390px layouts and mobile navigation")
  assert.deepEqual(browserErrors, [])
  console.log(
    JSON.stringify(
      {
        ok: true,
        checks: completed,
        screenshots: [
          "shots/admin-notifications.png",
          "shots/admin-1440.png",
          "shots/admin-1024.png",
          "shots/admin-768.png",
          "shots/admin-390.png",
        ],
      },
      null,
      2,
    ),
  )
} finally {
  try {
    await send("Browser.close", {}, null)
  } catch {
    chrome.kill("SIGTERM")
  }
  socket?.close()
  await pause(150)
  fs.rmSync(profile, { recursive: true, force: true })
}
