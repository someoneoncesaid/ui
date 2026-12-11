import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/";
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-inputs-"));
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
  await open("textarea", '[data-slot="textarea"]');
  await check('[data-slot="textarea"]', {
    minHeight: "110px",
    maxHeight: "none",
    fontSize: "14px",
    fontWeight: "400",
    lineHeight: "19.6px",
    paddingTop: "12px",
    paddingLeft: "12px",
    borderWidth: "1px",
    borderRadius: "18px",
  });
  await evaluate('document.querySelector("[data-slot=textarea]").focus()');
  await pause(250);
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=textarea]")).outlineOffset',
    ),
    "2px",
  );
  await evaluate(
    'document.querySelector("[data-slot=textarea]").disabled = true',
  );
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=textarea]")).opacity',
    ),
    "0.6",
  );
  await open("password-input", '[data-slot="password-input"]');
  await check('[data-slot="password-input"]', {
    fontSize: "14px",
    lineHeight: "19.6px",
    height: "44px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  assert.deepEqual(await evaluate(`(() => {
    const shell = document.querySelector('[data-slot="password-input"]');
    const button = shell.querySelector('[data-slot="password-input-toggle"]').getBoundingClientRect();
    const eye = shell.querySelector('[data-slot="password-toggle-glyph"]').getBoundingClientRect();
    const box = shell.getBoundingClientRect();
    return {
      gaps: [button.top - box.top, box.bottom - button.bottom, box.right - button.right],
      button: [button.width, button.height],
      eye: [eye.width, eye.height, eye.left - button.left, eye.top - button.top],
    };
  })()`), {
    gaps: [7, 7, 7],
    button: [30, 30],
    eye: [18, 18, 6, 6],
  });
  await click('[data-slot="password-input-toggle"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=password-input-control]").type',
    ),
    "text",
  );
  await click('[data-slot="password-input-toggle"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=password-input-control]").type',
    ),
    "password",
  );
  await open("number-input", '[data-slot="number-input-group"]');
  await check('[data-slot="number-input-group"]', {
    fontSize: "14px",
    lineHeight: "19.6px",
    height: "44px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  await click('[data-slot="number-input-increment"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=number-input-control]").value',
    ),
    "2",
  );
  await click('[data-slot="number-input-decrement"]');
  await click('[data-slot="number-input-decrement"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=number-input-control]").value',
    ),
    "1",
  );
  const increment = await evaluate(`(() => {
    const box = document.querySelector('[data-slot="number-input-increment"]').getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  })()`);
  const quantity = () => evaluate('Number(document.querySelector("[data-slot=number-input-control]").value)');
  await send("Input.dispatchMouseEvent", { type: "mousePressed", button: "left", buttons: 1, clickCount: 1, ...increment });
  assert.equal(await quantity(), 2);
  await waitFor(async () => (await quantity()) >= 4, "Number input repeats while held");
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", button: "left", buttons: 0, clickCount: 1, ...increment });
  const released = await quantity();
  await pause(220);
  assert.equal(await quantity(), released);
  assert.equal(
    await evaluate('document.querySelector("[data-slot=number-input-readout] [data-slot=rolling-text]").textContent'),
    String(released),
  );
  await send("Input.insertText", { text: "3" });
  assert.deepEqual(
    await evaluate(`(() => {
      const value = document.querySelector('[data-slot="number-input-value"]');
      return [
        value.hasAttribute("data-editing"),
        getComputedStyle(value.querySelector('[data-slot="number-input-readout"]')).opacity,
      ];
    })()`),
    [true, "0"],
  );
  await open("search", '[data-slot="input-group"][data-search]');
  await check('[data-slot="input-group"][data-search]', {
    fontSize: "14px",
    lineHeight: "19.6px",
    height: "44px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  assert.equal(
    await evaluate(
      'document.querySelector("[data-search] input").type',
    ),
    "search",
  );
  const tokenColor = (token) =>
    evaluate(
      `(() => { const probe = document.createElement("span"); probe.style.color = "var(${token})"; document.querySelector("[data-search]").append(probe); const color = getComputedStyle(probe).color; probe.remove(); return color; })()`,
    );
  const iconColor = () =>
    evaluate(
      'getComputedStyle(document.querySelector("[data-search] [data-slot=search-icon]")).color',
    );
  assert.equal(await iconColor(), await tokenColor("--muted"));
  await evaluate('document.querySelector("[data-search] input").focus()');
  await pause(250);
  assert.equal(await iconColor(), await tokenColor("--ink"));
  const typeSearch = (value) =>
    evaluate(
      `(() => { const input = document.querySelector("[data-search] input"); input.focus(); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; setter.call(input, ${JSON.stringify(value)}); input.dispatchEvent(new Event("input", { bubbles: true })); })()`,
    );
  const searchMetrics = () =>
    evaluate(
      `(() => { const group = document.querySelector("[data-search]"); const slot = group.querySelector('[data-slot="search-clear-slot"]'); const clear = group.querySelector('[data-slot="input-clear"]'); return { inputWidth: group.querySelector("input").offsetWidth, slotWidth: slot.offsetWidth, clearPresent: !!clear, clearOpacity: clear ? getComputedStyle(clear).opacity : null }; })()`,
    );
  const empty = await searchMetrics();
  assert.equal(empty.slotWidth, 24);
  assert.equal(empty.clearPresent, false);
  await typeSearch("design tokens");
  await pause(400);
  const filled = await searchMetrics();
  assert.equal(filled.slotWidth, 24);
  assert.equal(filled.clearPresent, true);
  assert.equal(filled.clearOpacity, "1");
  assert.equal(
    filled.inputWidth,
    empty.inputWidth,
    "clear button slot is reserved, so typing must not resize the input",
  );
  await evaluate('document.querySelector("[data-search] [data-slot=input-clear]").click()');
  await pause(250);
  assert.equal(
    await evaluate('document.querySelector("[data-search] input").value'),
    "",
  );
  assert.equal(
    await evaluate("document.activeElement === document.querySelector('[data-search] input')"),
    true,
    "clearing returns focus to the field",
  );
  const cleared = await searchMetrics();
  assert.equal(cleared.clearPresent, false);
  assert.equal(cleared.inputWidth, empty.inputWidth);
  await typeSearch("again");
  await pause(400);
  await evaluate(
    'document.querySelector("[data-search] input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))',
  );
  await pause(250);
  assert.equal(
    await evaluate('document.querySelector("[data-search] input").value'),
    "",
    "Escape clears a filled search field",
  );
  /* The error demo fails its pattern, so native validation can reveal
     the message the same way it does for Input. */
  await evaluate(
    'document.querySelectorAll("[data-search]")[1].querySelector("input").checkValidity()',
  );
  await pause(400);
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-search]")[1].querySelector("input").getAttribute("aria-invalid")',
    ),
    "true",
  );
  const errorBorder = await evaluate(
    'getComputedStyle(document.querySelectorAll("[data-search]")[1]).borderTopColor',
  );
  assert.equal(errorBorder, await tokenColor("--danger"));
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-search]")[1].closest("[data-slot=field]").textContent.includes("at least 4 characters")',
    ),
    true,
  );
  await open("field", '[data-slot="field"] input[type="email"]');
  const emailField = '[data-slot="field"]:has(input[type="email"])';
  await check(`${emailField} > [data-slot="field-label"]`, {
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "19.6px",
  });
  await click(`${emailField} ~ [data-slot="row"] button[type="submit"]`);
  await waitFor(() => evaluate(`(() => {
    const field = document.querySelector('${emailField}');
    const input = field.querySelector("input");
    const error = field.querySelector('[data-slot="field-error"]');
    return error?.textContent.includes("Enter your email address.") &&
      [input.getAttribute("aria-describedby"), input.getAttribute("aria-errormessage")]
        .some(ids => ids?.split(" ").includes(error.id));
  })()`), "Field error appears and remains associated with the input");
  await check(`${emailField} > [data-slot="field-error"]`, {
    animationName: "field-error-in, field-error-open",
  });
  const openingHeights = await evaluate(`(() => {
    const error = document.querySelector('${emailField} > [data-slot="field-error"]');
    const opening = error.getAnimations().find(animation => animation.animationName === "field-error-open");
    if (!opening) return null;
    opening.pause();
    opening.currentTime = 0;
    const start = error.getBoundingClientRect().height;
    opening.currentTime = 50;
    const middle = error.getBoundingClientRect().height;
    opening.finish();
    const end = error.getBoundingClientRect().height;
    return { start, middle, end };
  })()`);
  assert.ok(openingHeights && openingHeights.start < 1 &&
    openingHeights.middle > openingHeights.start && openingHeights.middle < openingHeights.end,
  JSON.stringify(openingHeights));
  await evaluate(`document.querySelector('${emailField} input').focus()`);
  await send("Input.insertText", { text: "invalid" });
  await waitFor(() => evaluate(`(() => {
    const error = document.querySelector('${emailField} > [data-slot="field-error"]');
    return error?.textContent.includes("Enter an email address like") &&
      parseFloat(error.style.getPropertyValue("--field-error-from")) > 0;
  })()`), "Replacement error starts from the previous row height");
  const errorId = await evaluate(`document.querySelector('${emailField} > [data-slot="field-error"]').id`);
  await evaluate(`document.querySelector('${emailField} input').select()`);
  await send("Input.insertText", { text: "hollis@example.com" });
  await waitFor(() => evaluate(`(() => {
    const field = document.querySelector('${emailField}');
    const copy = field.querySelector('[data-slot="field-error-exit"]');
    const input = field.querySelector("input");
    return copy?.inert && copy.getAttribute("aria-hidden") === "true" &&
      !field.querySelector('[data-slot="field-error"]') &&
      ![input.getAttribute("aria-describedby"), input.getAttribute("aria-errormessage")]
        .some(ids => ids?.split(" ").includes(${JSON.stringify(errorId)}));
  })()`), "Field visual exit preserves current accessibility state");
  await waitFor(
    () => evaluate(`!document.querySelector('${emailField} > [data-slot="field-error-exit"]')`),
    "Field exit finishes"
  );
  await evaluate(`(() => {
    const input = document.querySelector('${emailField} input');
    input.select();
  })()`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await check(`${emailField} > [data-slot="field-error"]`, {
    animationName: "none",
  });
  await open("field", '[data-slot="field-set"] [data-slot="grid"]');
  const fieldRows = () => evaluate(`(() => {
    const set = document.querySelector('[data-slot="field-set"]');
    const fields = [...set.querySelectorAll('[data-slot="grid"] > [data-slot="field"]')];
    return {
      sideBySide: fields[0].offsetTop === fields[1].offsetTop,
      withinBounds: fields.every(field => {
        const box = field.querySelector("input").getBoundingClientRect();
        const bounds = set.getBoundingClientRect();
        return box.left >= bounds.left && box.right <= bounds.right;
      }),
      labelsLinked: fields.every(field => field.querySelector("label").control === field.querySelector("input")),
    };
  })()`);
  assert.deepEqual(await fieldRows(), { sideBySide: true, withinBounds: true, labelsLinked: true });
  await evaluate('document.querySelector("[data-slot=field-set]").style.width = "240px"');
  assert.deepEqual(await fieldRows(), { sideBySide: false, withinBounds: true, labelsLinked: true });
  assert.deepEqual(browserErrors, []);
  console.log(
    "Text fields: textarea reference metrics/focus/disabled, password visibility, number input metrics/increment/minimum, search clear/focus/Escape/error, Field metrics and validation passed.",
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
