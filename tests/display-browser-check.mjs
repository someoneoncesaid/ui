import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/";
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-display-"));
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
  throw new Error(
    `Timed out waiting for ${label}${last ? `: ${last.message}` : ""}`,
  );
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
  socket = new WebSocket(
    `ws://127.0.0.1:${endpoint.port}${endpoint.browserPath}`,
  );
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
          .join(" "),
      );
  });
  const { targetId } = await send(
    "Target.createTarget",
    { url: "about:blank" },
    null,
  );
  sessionId = (
    await send("Target.attachToTarget", { targetId, flatten: true }, null)
  ).sessionId;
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
    await send("Page.navigate", {
      url: new URL(`components/${name}`, url).href,
    });
    await waitFor(
      () => evaluate(`!!document.querySelector(${JSON.stringify(selector)})`),
      name,
    );
  }
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  async function check(selector, expected) {
    const actual = await evaluate(
      `(() => { const css = getComputedStyle(document.querySelector(${JSON.stringify(selector)})); return Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map(key => [key, css[key]])); })()`,
    );
    assert.deepEqual(actual, expected, selector);
  }
  await open("avatar", '[data-slot="avatar"]');
  await check('[data-slot="avatar"]', {
    width: "36px",
    height: "36px",
    borderWidth: "1px",
    fontSize: "12px",
    fontWeight: "500",
    overflow: "visible",
  });
  for (const [size, pixels, fontSize] of [
    ["sm", 28, "10px"],
    ["md", 36, "12px"],
    ["lg", 48, "14px"],
    ["xl", 88, "22px"],
  ]) {
    await check(`[data-slot="avatar"][data-size="${size}"]`, {
      width: `${pixels}px`,
      height: `${pixels}px`,
      fontSize,
    });
  }
  await evaluate(
    `document.querySelector('[data-slot=avatar-image]').src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36"><rect width="36" height="36" fill="red"/></svg>'`,
  );
  await waitFor(
    () =>
      evaluate(
        'document.querySelector("[data-slot=avatar]").dataset.loadingStatus === "loaded"',
      ),
    "Avatar image loaded",
  );
  await pause(300);
  await check('[data-slot="avatar-image"]', {
    transitionDuration: "0.24s, 0.24s",
  });
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=avatar-image]")).filter',
    ),
    "none",
  );
  await open("separator", '[data-slot="separator"]');
  await check('[data-slot="separator"]', { height: "1px", flexShrink: "0" });
  await open("button-group", "[data-sink-button-group]");
  await check("[data-sink-button-group]", {
    borderRadius: "18px",
    borderWidth: "1px",
  });
  const solid = await evaluate(
    `(() => {const group=document.querySelectorAll('[data-sink-button-group]')[1];const style=getComputedStyle(group);const probe=document.createElement('i');probe.style.color='var(--tile-ink)';group.append(probe);const ink=getComputedStyle(probe).color;probe.remove();return [style.backgroundColor,ink]})()`,
  );
  assert.equal(solid[0], solid[1]);
  await check("[data-sink-button-group] > [data-sink-button]", {
    height: "42px",
    fontSize: "14px",
    fontWeight: "500",
    paddingLeft: "14px",
  });
  assert.deepEqual(browserErrors, []);
  console.log(
    "Display: Avatar reference sizes/type/image color, Separator thickness, Button Group shape/type/primary fill passed.",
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
  if (chrome.exitCode === null && chrome.signalCode === null)
    chrome.kill("SIGTERM");
  await stopped;
  fs.rmSync(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  });
}
