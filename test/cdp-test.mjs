// Live test driver for Hearth Budget. Serves app/ over localhost, drives
// headless Chromium through CDP (built-in WebSocket, no dependencies),
// clicks every control, checks the figures stay consistent, and takes the
// four screenshots into screenshots/.
//
// Run:  node test/cdp-test.mjs
// Exit 0 only when every check passes.

import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { join, extname } from "node:path";

const REPO = "/home/hatch/workspace/makefun/best-household-budget-site-20261126-1457";
const APP = join(REPO, "app");
const SHOTS = join(REPO, "screenshots");
const CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const PORT = 8933;
const CDP_PORT = 9335;

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

let pass = 0;
let fail = 0;
function check(name, cond, extra) {
  if (cond) {
    pass++;
    console.log("PASS  " + name + (extra ? " — " + extra : ""));
  } else {
    fail++;
    console.log("FAIL  " + name + (extra ? " — " + extra : ""));
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(SHOTS, { recursive: true });

const server = createServer((req, res) => {
  const path = decodeURIComponent(req.url.split("?")[0]);
  const file = join(APP, path === "/" ? "index.html" : path);
  if (!file.startsWith(APP) || !existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));

const chrome = spawn(CHROME, [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--mute-audio",
  "--remote-debugging-port=" + CDP_PORT,
  "--window-size=1280,800",
  "about:blank",
], { stdio: "ignore" });

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:" + CDP_PORT + "/json/list");
      const list = await res.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) { /* not up yet */ }
    await sleep(250);
  }
  throw new Error("CDP did not come up");
}

const ws = new WebSocket(await getWsUrl());
await new Promise((r) => { ws.onopen = r; });
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
const failedRequests = [];

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  }
  if (msg.method === "Runtime.exceptionThrown") {
    const d = msg.params.exceptionDetails;
    consoleErrors.push("exception: " + (d.exception?.description || d.text || "unknown"));
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    consoleErrors.push("console.error: " + msg.params.args.map((a) => a.value || a.description || "").join(" "));
  }
  if (msg.method === "Network.loadingFailed") {
    failedRequests.push(msg.params.errorText || "loading failed");
  }
  if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
    failedRequests.push(msg.params.response.status + " " + msg.params.response.url);
  }
  if (msg.method === "Page.javascriptDialogOpening") {
    send("Page.handleJavaScriptDialog", { accept: true });
  }
};

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evl(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails) {
    throw new Error("evaluate failed: " + JSON.stringify(result.exceptionDetails));
  }
  return result.result.value;
}

async function waitFor(expression, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if (await evl(expression)) return true;
    } catch (e) { /* keep waiting */ }
    await sleep(150);
  }
  return false;
}

async function click(selector) {
  return evl(
    '(() => { const el = document.querySelector(' + JSON.stringify(selector) + '); if (!el) return "missing"; el.click(); return "ok"; })()'
  );
}

async function setField(selector, value) {
  return evl(
    '(() => { const el = document.querySelector(' + JSON.stringify(selector) + '); if (!el) return "missing"; ' +
    'if (el.tagName === "SELECT") { el.value = ' + JSON.stringify(value) + '; } else { ' +
    'const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; ' +
    'setter.call(el, ' + JSON.stringify(value) + '); } ' +
    'el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); return "ok"; })()'
  );
}

async function shot(name) {
  const result = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
  writeFileSync(join(SHOTS, name), Buffer.from(result.data, "base64"));
}

async function goRoute(route) {
  await evl('location.hash = "#/' + route + '"');
  await sleep(350);
}

await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://127.0.0.1:" + PORT + "/" });
// Wait for the app module to run: the placeholder "$0.00" must be replaced.
await waitFor('window.__hearth && document.querySelector("#dash-income").textContent !== "$0.00"');

// ---------- 1. Dashboard on the seeded household ----------
const dashIncome = await evl('document.querySelector("#dash-income").textContent');
const dashExpense = await evl('document.querySelector("#dash-expense").textContent');
const dashRemaining = await evl('document.querySelector("#dash-remaining").textContent');
const storeTotals = await evl(`(() => {
  const s = window.__hearth.store;
  const nov = s.transactions.filter(t => t.date.startsWith("2026-11"));
  const inc = nov.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const exp = nov.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  return { inc, exp, count: nov.length };
})()`);
check("dashboard income matches store", dashIncome === "$" + storeTotals.inc.toLocaleString("en-US", { minimumFractionDigits: 2 }), dashIncome + " vs store $" + storeTotals.inc);
check("dashboard spending matches store", dashExpense === "$" + storeTotals.exp.toLocaleString("en-US", { minimumFractionDigits: 2 }), dashExpense + " vs store $" + storeTotals.exp);
check("dashboard remaining = income - spending", dashRemaining === "$" + (storeTotals.inc - storeTotals.exp).toLocaleString("en-US", { minimumFractionDigits: 2 }), dashRemaining);
check("dashboard category chart drawn", await evl('document.querySelectorAll("#chart-cat svg rect").length > 0'), "bars present");
check("dashboard flow chart drawn", await evl('document.querySelectorAll("#chart-flow svg rect").length === 2'));
check("dashboard recent list has 5 rows", await evl('document.querySelectorAll("#dash-recent li").length === 5'));
check("dashboard bills list shown", await evl('document.querySelectorAll("#dash-bills li").length >= 8'));
check("dashboard goals strip shown", await evl('document.querySelectorAll("#dash-goals .goal-mini").length === 4'));
check("month label is November 2026", await evl('document.querySelector("#month-label").textContent === "November 2026"'));

// ---------- 2. Screenshots (pristine seed state) ----------
await shot("1-dashboard.jpg");
await goRoute("transactions");
await shot("2-transactions.jpg");
await goRoute("budgets");
await shot("3-budgets.jpg");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await goRoute("dashboard");
await sleep(300);
const phoneOverflow = await evl("document.documentElement.scrollWidth - document.documentElement.clientWidth");
check("phone layout has no horizontal overflow", phoneOverflow <= 1, "overflow " + phoneOverflow + "px");
await shot("4-phone.jpg");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await goRoute("dashboard");

// ---------- 3. Month switcher ----------
await click("#btn-prev-month");
await sleep(300);
check("prev month switches label to October 2026", await evl('document.querySelector("#month-label").textContent === "October 2026"'));
const octIncome = await evl('document.querySelector("#dash-income").textContent');
check("October income differs from November", octIncome !== dashIncome, octIncome);
await click("#btn-next-month");
await sleep(300);
check("next month returns to November 2026", await evl('document.querySelector("#month-label").textContent === "November 2026"'));

// ---------- 4. Transactions: add, edit, delete, filters ----------
await goRoute("transactions");
const rowsBefore = await evl('document.querySelectorAll("#tx-rows tr").length');
await setField("#tx-date", "2026-11-27");
await setField("#tx-desc", "CDP test lunch");
await setField("#tx-type", "expense");
await setField("#tx-cat", "Entertainment");
await setField("#tx-amount", "12.34");
await click("#tx-submit");
await sleep(300);
const rowsAfterAdd = await evl('document.querySelectorAll("#tx-rows tr").length');
check("add transaction grows the table", rowsAfterAdd === rowsBefore + 1, rowsBefore + " -> " + rowsAfterAdd);
check("added transaction is listed", await evl('document.body.textContent.includes("CDP test lunch")'));
const expAfterAdd = await evl('(() => { const s = window.__hearth.store; return s.transactions.filter(t => t.date.startsWith("2026-11") && t.type === "expense").reduce((a, t) => a + t.amount, 0); })()');
check("added amount reaches the store total", Math.abs(expAfterAdd - storeTotals.exp - 12.34) < 0.001, "expense now " + expAfterAdd);

// Edit it: find its Edit button, change the amount to 20.00, save.
const editClicked = await evl(`(() => {
  const rows = [...document.querySelectorAll("#tx-rows tr")];
  const row = rows.find(r => r.textContent.includes("CDP test lunch"));
  if (!row) return "missing";
  row.querySelector("[data-edit-tx]").click();
  return "ok";
})()`);
check("edit button opens the form", editClicked === "ok" && (await evl('document.querySelector("#tx-form-title").textContent === "Edit transaction"')));
await setField("#tx-amount", "20.00");
await click("#tx-submit");
await sleep(300);
const editedAmount = await evl('(() => { const t = window.__hearth.store.transactions.find(t => t.description === "CDP test lunch"); return t ? t.amount : null; })()');
check("edit saves the new amount", editedAmount === 20, "amount " + editedAmount);

// Persistence: reload and the edited transaction must still be there.
await send("Page.reload", { ignoreCache: true });
await waitFor('window.__hearth && document.querySelector("#dash-income").textContent !== "$0.00"');
await goRoute("transactions");
check("edited transaction survives reload", await evl('document.body.textContent.includes("CDP test lunch")'));

// Delete it (confirm dialog auto-accepted).
await evl(`(() => {
  const rows = [...document.querySelectorAll("#tx-rows tr")];
  const row = rows.find(r => r.textContent.includes("CDP test lunch"));
  if (!row) return "missing";
  row.querySelector("[data-delete-tx]").click();
  return "ok";
})()`);
await sleep(300);
check("delete removes the transaction", await evl('!document.body.textContent.includes("CDP test lunch")'));

// Filters: expenses only + search "groceries".
await setField("#flt-type", "expense");
await setField("#flt-search", "groceries");
await sleep(300);
const filteredRows = await evl('document.querySelectorAll("#tx-rows tr").length');
check("filters narrow the list", filteredRows > 0 && filteredRows < rowsBefore, filteredRows + " rows");
check("filtered rows are all groceries", await evl('[...document.querySelectorAll("#tx-rows tr")].every(r => r.textContent.toLowerCase().includes("groceries"))'));
await click("#btn-clear-filters");
await sleep(300);
check("clear filters restores the full list", await evl('document.querySelectorAll("#tx-rows tr").length === ' + rowsBefore));

// ---------- 5. Budgets: change a limit ----------
await goRoute("budgets");
await setField('[data-budget-cat="Groceries"]', "700");
await evl('document.querySelector(\'[data-save-budget="Groceries"]\').click()');
await sleep(300);
const newLimit = await evl('window.__hearth.store.budgets["Groceries"]');
check("budget limit saves to the store", newLimit === 700, "limit " + newLimit);
check("budget card shows the new limit", await evl('document.body.textContent.includes("$700.00")'));

// ---------- 6. Bills: toggle paid, add, delete ----------
await goRoute("bills");
const billBefore = await evl('(() => { const li = [...document.querySelectorAll("#bill-list li")].find(l => l.textContent.includes("Electric bill")); return li ? li.querySelector(".paid-tag").textContent : "missing"; })()');
await evl('(() => { const li = [...document.querySelectorAll("#bill-list li")].find(l => l.textContent.includes("Electric bill")); li.querySelector("[data-toggle-bill]").click(); })()');
await sleep(300);
const billAfter = await evl('(() => { const li = [...document.querySelectorAll("#bill-list li")].find(l => l.textContent.includes("Electric bill")); return li ? li.querySelector(".paid-tag").textContent : "missing"; })()');
check("bill toggle flips paid state", billBefore === "Unpaid" && billAfter === "Paid", billBefore + " -> " + billAfter);
await setField("#bill-name", "CDP test bill");
await setField("#bill-amount", "9.99");
await setField("#bill-day", "3");
await click("#bill-form button[type=submit]");
await sleep(300);
check("add bill appears in the list", await evl('document.body.textContent.includes("CDP test bill")'));
await evl('(() => { const li = [...document.querySelectorAll("#bill-list li")].find(l => l.textContent.includes("CDP test bill")); li.querySelector("[data-delete-bill]").click(); })()');
await sleep(300);
check("delete bill removes it", await evl('!document.body.textContent.includes("CDP test bill")'));

// ---------- 7. Goals: add funds, add goal, delete goal ----------
await goRoute("goals");
const savedBefore = await evl('window.__hearth.store.goals.find(g => g.name === "New car").saved');
await evl('(() => { const card = [...document.querySelectorAll(".goal-card")].find(c => c.textContent.includes("New car")); const input = card.querySelector("[data-goal-amount]"); const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(input, "100"); input.dispatchEvent(new Event("input", { bubbles: true })); card.querySelector("[data-add-goal]").click(); })()');
await sleep(300);
const savedAfter = await evl('window.__hearth.store.goals.find(g => g.name === "New car").saved');
check("add funds raises the goal total", savedAfter === savedBefore + 100, savedBefore + " -> " + savedAfter);
await setField("#goal-name", "CDP test goal");
await setField("#goal-target", "500");
await click("#goal-form button[type=submit]");
await sleep(300);
check("add goal appears", await evl('document.body.textContent.includes("CDP test goal")'));
await evl('(() => { const card = [...document.querySelectorAll(".goal-card")].find(c => c.textContent.includes("CDP test goal")); card.querySelector("[data-delete-goal]").click(); })()');
await sleep(300);
check("delete goal removes it", await evl('!document.body.textContent.includes("CDP test goal")'));

// ---------- 8. Reports ----------
await goRoute("reports");
check("reports table has 6 months", await evl('document.querySelectorAll("#report-rows tr").length === 6'));
check("reports trend chart drawn", await evl('document.querySelectorAll("#report-trend svg rect").length > 0'));
check("reports biggest category named", await evl('document.querySelector("#report-biggest").textContent.includes("Housing")'), await evl('document.querySelector("#report-biggest").textContent'));
check("reports top expenses listed", await evl('document.querySelectorAll("#report-top li").length === 5'));

// ---------- 9. Export / import round-trip ----------
const exportJson = await evl("JSON.stringify(window.__hearth.store)");
let exportOk = false;
try {
  const parsed = JSON.parse(exportJson);
  exportOk = Array.isArray(parsed.transactions) && parsed.transactions.length > 0 && Array.isArray(parsed.goals);
} catch (e) { /* not ok */ }
check("store exports as valid JSON backup", exportOk);
await click("#btn-export");
await sleep(500);
check("export button shows a toast", await evl('!document.querySelector("#toast").hidden && document.querySelector("#toast").textContent.includes("Backup downloaded")'));
// Import the same backup back through the file input.
const importPath = "/tmp/hearth-import-test.json";
writeFileSync(importPath, exportJson);
const doc = await send("DOM.getDocument", { depth: -1 });
const inputNode = await send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: "#file-import" });
await send("DOM.setFileInputFiles", { files: [importPath], nodeId: inputNode.nodeId });
await sleep(500);
check("import accepts the backup", await evl('document.querySelector("#toast").textContent.includes("imported")'));

// ---------- 10. Reset restores the seed ----------
await click("#btn-reset");
await sleep(400);
const afterReset = await evl('(() => { const s = window.__hearth.store; return { tx: s.transactions.length, groceries: s.budgets["Groceries"], goals: s.goals.length }; })()');
check("reset restores seed transactions", afterReset.tx === 130, afterReset.tx + " transactions");
check("reset restores the Groceries limit", afterReset.groceries === 600, "limit " + afterReset.groceries);
check("reset restores 4 goals", afterReset.goals === 4);

// ---------- 11. No console errors, no failed requests ----------
check("no console errors or exceptions", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
check("no failed network requests", failedRequests.length === 0, failedRequests.slice(0, 3).join(" | "));
const externalReqs = await evl('performance.getEntriesByType("resource").map(r => r.name).filter(n => !n.startsWith("http://127.0.0.1:" + ' + PORT + ')).length');
check("no external requests at all", externalReqs === 0, externalReqs + " external");

console.log("\n" + pass + " passed, " + fail + " failed");
chrome.kill();
server.close();
ws.close();
process.exit(fail === 0 ? 0 : 1);
