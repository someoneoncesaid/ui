import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const url = process.env.THEME_TEST_URL;
if (!url) throw new Error("Set THEME_TEST_URL to the running Rspress site");
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-table-"));
fs.mkdirSync("shots", { recursive: true });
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
);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let socket;
let sessionId;
let nextId = 0;
const pending = new Map();
const browserErrors = [];

async function waitFor(check, label, timeout = 15000) {
  const started = Date.now();
  let last;
  while (Date.now() - started < timeout) {
    try {
      const value = await check();
      if (value) return value;
    } catch (error) {
      last = error;
    }
    await pause(80);
  }
  throw new Error(`Timed out waiting for ${label}${last ? `: ${last.message}` : ""}`);
}

function send(method, params = {}, targetSession = sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(
      JSON.stringify({
        id,
        method,
        params,
        ...(targetSession ? { sessionId: targetSession } : {}),
      }),
    );
  });
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails)
    throw new Error(
      result.exceptionDetails.exception?.description ?? "Evaluation failed",
    );
  return result.result.value;
}

try {
  const endpoint = await waitFor(() => {
    const file = path.join(profile, "DevToolsActivePort");
    if (!fs.existsSync(file)) return null;
    const [port, browserPath] = fs
      .readFileSync(file, "utf8")
      .trim()
      .split("\n");
    return { port, browserPath };
  }, "Chrome");
  socket = new WebSocket(`ws://127.0.0.1:${endpoint.port}${endpoint.browserPath}`);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const request = pending.get(message.id);
      if (!request) return;
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
    if (message.method === "Runtime.exceptionThrown")
      browserErrors.push(
        message.params.exceptionDetails.exception?.description ??
          message.params.exceptionDetails.text,
      );
    if (
      message.method === "Runtime.consoleAPICalled" &&
      message.params.type === "error"
    )
      browserErrors.push(
        message.params.args
          .map((argument) => argument.value ?? argument.description)
          .join(","),
      );
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" }, null);
  sessionId = (await send("Target.attachToTarget", { targetId, flatten: true }, null)).sessionId;
  await send("Target.activateTarget", { targetId }, null);
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  async function open(name, selector) {
    await send("Page.navigate", { url: new URL(`preview?demo=${name}`, url).href });
    await waitFor(
      () => evaluate(`!!document.querySelector(${JSON.stringify(selector)})`),
      name,
    );
  }
  async function check(selector, expected) {
    const actual = await evaluate(
      `(() => { const css = getComputedStyle(document.querySelector(${JSON.stringify(selector)})); return Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map(key => [key, css[key]])); })()`,
    );
    assert.deepEqual(actual, expected, selector);
  }
  const key = (k, code, vk) =>
    send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: k,
      code,
      windowsVirtualKeyCode: vk,
    }).then(() =>
      send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: k,
        code,
        windowsVirtualKeyCode: vk,
      }),
    );
  const firstCell = () =>
    evaluate(
      `document.querySelector('[data-slot="data-table"] tbody tr td[data-primary]')?.textContent.trim()`,
    );
  const lastCell = () =>
    evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr')[document.querySelectorAll('[data-slot="data-table"] tbody tr').length - 1].querySelector('td[data-primary]')?.textContent.trim()`,
    );

  // Basic sorting, metrics, band, keyboard header navigation
  await open("sortable-data-table", '[data-slot="sortable-data-table"]');
  await waitFor(
    () => evaluate(`!!document.querySelector('[data-slot="data-table"][data-fixed]')`),
    "locked widths",
  );
  await check('[data-slot="sortable-data-table"]', { borderRadius: "18px" });
  await check('[data-slot="data-table"] th', { height: "44px", fontWeight: "500" });
  await check('[data-slot="data-table"] td', { height: "52px" });
  await check('[data-slot="data-table-sort-button"]', { height: "44px" });
  await check('[data-slot="data-table"] td[data-numeric]', { textAlign: "right" });
  // defaultSort desc by progress
  assert.equal(await firstCell(), "Billing migration");
  assert.equal(
    await evaluate(
      `document.querySelector('[data-key="progress"]').getAttribute('aria-sort')`,
    ),
    "descending",
  );
  assert.ok(
    await evaluate(`!!document.querySelector('[data-slot="data-table-band"]')`),
  );

  // Sort by Project ascending, empty value stays last
  await evaluate(
    `document.querySelector('[data-slot="data-table-sort-button"]').click()`,
  );
  await pause(650);
  assert.equal(await firstCell(), "Billing migration");
  assert.equal(await lastCell(), "");
  assert.equal(
    await evaluate(
      `document.querySelector('[data-key="name"]').getAttribute('aria-sort')`,
    ),
    "ascending",
  );

  // Toggle descending
  await evaluate(
    `document.querySelector('[data-slot="data-table-sort-button"]').click()`,
  );
  await pause(650);
  assert.equal(await firstCell(), "Website redesign");
  assert.equal(await lastCell(), "");

  // Arrow keys walk header controls
  await evaluate(`document.querySelector('[data-slot="data-table-sort-button"]').focus()`);
  await key("ArrowRight", "ArrowRight", 39);
  await pause(150);
  assert.equal(
    await evaluate(`document.activeElement?.dataset?.nav`),
    "head",
  );
  assert.match(
    await evaluate(`document.activeElement?.getAttribute('aria-label') ?? ''`),
    /Sort by Owner/,
  );

  // Reduced motion removes cell/button transitions
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await check('[data-slot="data-table"] td', { transitionDuration: "0s" });
  await send("Emulation.setEmulatedMedia", { features: [] });

  // Selectable: initial controlled selection, row click, Shift range, Escape, select all, clear focus
  await open("sortable-data-table-selectable", '[data-slot="data-table-clear"]');
  await pause(300);
  assert.equal(
    await evaluate(`document.querySelectorAll('[data-selected]').length`),
    1,
  );
  assert.match(
    await evaluate(
      `document.querySelector('[data-slot="data-table-count"]').textContent`,
    ),
    /1\s*selected/,
  );
  // Disabled rows are grayed out, their checkbox is disabled, and clicks do nothing
  assert.equal(
    await evaluate(`document.querySelectorAll('tr[data-disabled]').length`),
    1,
  );
  assert.equal(
    await evaluate(
      `document.querySelector('tr[data-disabled] [data-nav="row"]').disabled`,
    ),
    true,
  );
  await check("tr[data-disabled]", { cursor: "not-allowed" });
  assert.notEqual(
    await evaluate(
      `getComputedStyle(document.querySelector('tr[data-disabled] td[data-primary]')).color`,
    ),
    await evaluate(
      `getComputedStyle(document.querySelector('tbody tr:not([data-disabled]) td[data-primary]')).color`,
    ),
  );
  await evaluate(
    `document.querySelectorAll('[data-slot="data-table"] tbody tr')[2].dispatchEvent(new MouseEvent('click', { bubbles: true }))`,
  );
  await pause(300);
  assert.match(
    await evaluate(
      `document.querySelector('[data-slot="data-table-count"]').textContent`,
    ),
    /1\s*selected/,
  );
  // Click row index 3 (empty-name project)
  await evaluate(
    `document.querySelectorAll('[data-slot="data-table"] tbody tr')[3].dispatchEvent(new MouseEvent('click', { bubbles: true }))`,
  );
  await pause(300);
  assert.match(
    await evaluate(
      `document.querySelector('[data-slot="data-table-count"]').textContent`,
    ),
    /2\s*selected/,
  );
  // Shift-click the checkbox of row index 4 to extend from the row-3 anchor
  await evaluate(
    `document.querySelectorAll('[data-nav="row"]')[4].dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }))`,
  );
  await pause(300);
  assert.match(
    await evaluate(
      `document.querySelector('[data-slot="data-table-count"]').textContent`,
    ),
    /3\s*selected/,
  );
  // Arrow keys skip the disabled row (row index 2): down from row 1 lands on row 3
  await evaluate(`document.querySelectorAll('[data-nav="row"]')[1].focus()`);
  await key("ArrowDown", "ArrowDown", 40);
  await pause(150);
  assert.equal(
    await evaluate(
      `[...document.querySelectorAll('[data-slot="data-table"] tbody tr')].indexOf(document.activeElement.closest('tr'))`,
    ),
    3,
  );
  // Escape on a focused row checkbox clears selection
  await evaluate(`document.querySelector('[data-nav="row"]').focus()`);
  await key("Escape", "Escape", 27);
  await pause(300);
  assert.match(
    await evaluate(
      `document.querySelector('[data-slot="data-table-count"]').textContent`,
    ),
    /5\s*projects/,
  );
  assert.equal(
    await evaluate(`document.querySelectorAll('[data-selected]').length`),
    0,
  );
  // Select all selects only enabled rows (4 of 5), then clear via the footer button and land back on select-all
  await evaluate(
    `document.querySelector('[data-select-all] [data-nav="head"]').click()`,
  );
  await pause(300);
  assert.equal(
    await evaluate(`document.querySelectorAll('[data-selected]').length`),
    4,
  );
  assert.equal(
    await evaluate(
      `document.querySelector('[data-select-all] [data-nav="head"]').getAttribute('aria-checked')`,
    ),
    "true",
  );
  await evaluate(`document.querySelector('[data-slot="data-table-clear"]').click()`);
  await pause(300);
  assert.equal(
    await evaluate(`document.querySelectorAll('[data-selected]').length`),
    0,
  );
  assert.equal(
    await evaluate(
      `document.activeElement?.getAttribute('aria-label')`,
    ),
    "Select all rows",
  );

  // Empty state
  await open("sortable-data-table-empty", '[data-slot="data-table-empty"]');
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="data-table-empty"]').textContent.trim()`,
    ),
    "No projects yet",
  );

  // Actions column: row menu marks complete, then deletes the row
  await open("sortable-data-table-actions", '[data-slot="menu-trigger"]');
  await pause(300);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr').length`,
    ),
    5,
  );
  const clickItem = (text) =>
    evaluate(
      `(() => { const item = [...document.querySelectorAll('[data-slot="menu-item"]')].find((el) => el.textContent.trim() === ${JSON.stringify(text)}); if (!item) return false; item.click(); return true; })()`,
    );
  await evaluate(
    `document.querySelector('[aria-label="Website redesign的操作"]').click()`,
  );
  await waitFor(
    () => evaluate(`!!document.querySelector('[data-slot="menu-item"]')`),
    "row menu",
  );
  assert.equal(await clickItem("标记为完成"), true);
  await pause(400);
  assert.match(
    await evaluate(
      `document.querySelector('[data-slot="data-table"] tbody tr').textContent`,
    ),
    /100%/,
  );
  await evaluate(
    `document.querySelector('[aria-label="Website redesign的操作"]').click()`,
  );
  await waitFor(
    () => evaluate(`!!document.querySelector('[data-slot="menu-item"]')`),
    "row menu again",
  );
  assert.equal(await clickItem("删除项目"), true);
  await pause(400);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr').length`,
    ),
    4,
  );
  assert.equal(
    await evaluate(
      `[...document.querySelectorAll('[role="status"]')].some((el) => el.textContent.includes('已删除'))`,
    ),
    true,
  );

  // Action button styles: single Revoke button, then multiple inline buttons
  await open("sortable-data-table-action-single", '[data-slot="data-table"]');
  await pause(300);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr').length`,
    ),
    5,
  );
  await check('[data-slot="data-table"] tbody tr td:last-child', {
    textAlign: "right",
  });
  await evaluate(
    `(() => { const button = [...document.querySelectorAll('[data-slot="data-table"] tbody tr')][0].querySelectorAll('button'); [...button].find((el) => el.textContent.trim().startsWith('Revoke'))?.click(); })()`,
  );
  await pause(400);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr').length`,
    ),
    4,
  );
  await open("sortable-data-table-action-multiple", '[data-slot="data-table"]');
  await pause(300);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr').length`,
    ),
    5,
  );
  await evaluate(
    `(() => { const row = document.querySelectorAll('[data-slot="data-table"] tbody tr')[0]; [...row.querySelectorAll('button')].find((el) => el.textContent.trim().startsWith('删除'))?.click(); })()`,
  );
  await pause(400);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="data-table"] tbody tr').length`,
    ),
    4,
  );

  // Fixed columns: start/end cells stick while the middle scrolls underneath
  await open(
    "sortable-data-table-fixed-columns",
    '[data-slot="data-table"] th[data-fixed="start"]',
  );
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="data-table"] th[data-fixed="start"]')?.style.insetInlineStart !== ''`,
      ),
    "fixed offsets measured",
  );
  await check('[data-slot="data-table"] th[data-fixed="start"]', {
    position: "sticky",
  });
  await evaluate(
    `document.querySelector('[data-slot="data-table-scroller"]').style.width = '320px'`,
  );
  await pause(450);
  await evaluate(
    `document.querySelector('[data-slot="data-table-scroller"]').scrollLeft = 140`,
  );
  await pause(300);
  const fixedRects = await evaluate(
    `(() => { const scroller = document.querySelector('[data-slot="data-table-scroller"]').getBoundingClientRect(); const rect = (sel) => document.querySelector(sel).getBoundingClientRect(); return { scrollerLeft: scroller.left, scrollerRight: scroller.right, startLeft: rect('[data-slot="data-table"] th[data-fixed="start"]').left, endRight: rect('[data-slot="data-table"] th[data-fixed="end"]').right, middleLeft: rect('[data-slot="data-table"] th[data-key="key"]').left }; })()`,
  );
  assert.ok(
    Math.abs(fixedRects.startLeft - fixedRects.scrollerLeft) <= 2,
    `start column pinned at left edge: ${JSON.stringify(fixedRects)}`,
  );
  assert.ok(
    Math.abs(fixedRects.endRight - fixedRects.scrollerRight) <= 2,
    `end column pinned at right edge: ${JSON.stringify(fixedRects)}`,
  );
  assert.ok(
    fixedRects.middleLeft < fixedRects.scrollerLeft,
    `middle column scrolled under the pinned start column: ${JSON.stringify(fixedRects)}`,
  );
  const fixedShot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(
    "shots/sortable-data-table-fixed.png",
    Buffer.from(fixedShot.data, "base64"),
  );

  // Narrow layout: table becomes block rows, header strip stays flex
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await open("sortable-data-table", '[data-slot="sortable-data-table"]');
  await pause(400);
  await check('[data-slot="data-table"]', { display: "block", minWidth: "0px" });
  await check('[data-slot="data-table"] thead tr', { display: "flex" });
  await check('[data-slot="data-table"] td[data-primary]', { fontWeight: "500" });
  const shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(
    "shots/sortable-data-table-mobile.png",
    Buffer.from(shot.data, "base64"),
  );

  // Mobile action buttons: own full-width line below the details, equal widths
  await open("sortable-data-table-action-multiple", '[data-slot="data-table"]');
  await pause(400);
  const mobileActions = await evaluate(
    `(() => { const row = document.querySelector('[data-slot="data-table"] tbody tr'); const primary = row.querySelector('td[data-primary]').getBoundingClientRect(); const actions = row.querySelector('td[data-align="end"]'); const rect = actions.getBoundingClientRect(); return { primaryBottom: primary.bottom, primaryLeft: primary.left, actionsTop: rect.top, actionsLeft: rect.left, widths: [...actions.querySelectorAll('button')].map((b) => b.offsetWidth) }; })()`,
  );
  assert.ok(
    mobileActions.actionsTop >= mobileActions.primaryBottom - 1,
    `actions cell starts below the primary cell: ${JSON.stringify(mobileActions)}`,
  );
  assert.ok(
    Math.abs(mobileActions.actionsLeft - mobileActions.primaryLeft) <= 2,
    `actions cell spans the row from the left edge: ${JSON.stringify(mobileActions)}`,
  );
  assert.equal(mobileActions.widths.length, 3);
  assert.ok(
    Math.max(...mobileActions.widths) - Math.min(...mobileActions.widths) <= 1,
    `inline action buttons share equal widths: ${JSON.stringify(mobileActions.widths)}`,
  );

  // Fixed columns are disabled in the folded layout
  await open(
    "sortable-data-table-fixed-columns",
    '[data-slot="data-table"] th[data-fixed="start"]',
  );
  await pause(300);
  await check('[data-slot="data-table"] th[data-fixed="start"]', {
    position: "static",
  });
  const fixedMobileShot = await send("Page.captureScreenshot", {
    format: "png",
  });
  fs.writeFileSync(
    "shots/sortable-data-table-fixed-mobile.png",
    Buffer.from(fixedMobileShot.data, "base64"),
  );

  assert.deepEqual(browserErrors, []);
  console.log(
    "SortableDataTable: metrics, sorting, keyboard navigation, selection/Shift-range/Escape/clear-focus, disabled rows, actions column and button styles, fixed columns, empty state, reduced motion and narrow/mobile-action layout passed.",
  );
} finally {
  const stopped = new Promise((resolve) => {
    if (chrome.exitCode !== null || chrome.signalCode !== null) resolve();
    else chrome.once("exit", resolve);
  });
  try {
    await send("Browser.close", {}, null);
  } catch {
    chrome.kill("SIGTERM");
  }
  socket?.close();
  await Promise.race([stopped, pause(3000)]);
  if (chrome.exitCode === null && chrome.signalCode === null) chrome.kill("SIGTERM");
  await stopped;
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
