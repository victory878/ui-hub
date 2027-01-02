// 无头 Chrome（CDP）逐条验收 docs 站：每个组件的 hash 路由都要渲染出 demo 且不显示「草稿」，
// 外加 #/verify 页一次性渲染全部 demo，捕获 ErrorBoundary 报错与 console 异常。
// 用法：node scripts/check-docs.mjs [http://host/base/]   （不给 base 时自己起静态服务器托管 apps/docs/dist）
// 需要 Node 22+（内置 WebSocket / fetch）与 Chrome（可用 CHROME 环境变量指定）。
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "apps/docs/dist");
if (!existsSync(resolve(dist, "index.html"))) throw new Error("先跑 pnpm build 生成 apps/docs/dist");

const chrome =
  process.env.CHROME ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => existsSync(p));
if (!chrome) throw new Error("找不到 Chrome，设 CHROME 环境变量");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

let base = process.argv[2];
let server = null;
if (!base) {
  server = createServer((req, res) => {
    let path = normalize(join(dist, decodeURIComponent((req.url || "/").split("?")[0])));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
    if (!path.startsWith(dist) || !existsSync(path)) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(readFileSync(path));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}/`;
}

const port = 9300 + Math.floor(Math.random() * 600);
const profile = mkdtempSync(join(tmpdir(), "uihub-check-"));
const proxyArgs = process.env.CHROME_PROXY
  ? [`--proxy-server=${process.env.CHROME_PROXY}`, "--proxy-bypass-list=127.0.0.1;localhost"]
  : [];
const proc = spawn(
  chrome,
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--disable-extensions", "--no-first-run", ...proxyArgs, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"],
  { stdio: "ignore" }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, what) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`timeout ${ms}ms: ${what}`)), ms))]);

let wsUrl = null;
for (let i = 0; i < 100 && !wsUrl; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find((t) => t.type === "page");
    if (page?.webSocketDebuggerUrl) wsUrl = page.webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(200);
}
if (!wsUrl) throw new Error("Chrome CDP 没起来");

const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => {
  ws.addEventListener("open", res, { once: true });
  ws.addEventListener("error", () => rej(new Error("CDP ws connect failed")), { once: true });
});

let seq = 0;
const pending = new Map();
const exceptions = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(String(ev.data));
  if (msg.id && pending.has(msg.id)) {
    const { resolve: res, reject: rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
  } else if (msg.method === "Runtime.exceptionThrown") {
    const d = msg.params.exceptionDetails;
    exceptions.push(`${d.text} ${d.exception?.description ?? ""}`.slice(0, 300));
  }
});
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, { resolve: res, reject: rej });
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
await send("Runtime.enable");

const evalJs = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "evaluate threw");
  return r.result.value;
};

const goto = async (hash, n) => {
  const url = `${base}?r=${n}#/${hash}`;
  const loaded = new Promise((resolveLoad) => {
    const h = (ev) => {
      const m = JSON.parse(String(ev.data));
      if (m.method === "Page.loadEventFired") { ws.removeEventListener("message", h); resolveLoad(); }
    };
    ws.addEventListener("message", h);
    setTimeout(() => { ws.removeEventListener("message", h); resolveLoad(); }, 15000);
  });
  await send("Page.navigate", { url });
  await loaded;
  await sleep(350);
};

const registry = JSON.parse(readFileSync(resolve(root, "registry/components.json"), "utf8"));
const comps = registry.components;
const fails = [];
let n = 0;

// 1) 全量 verify 页
try {
  await goto("verify", n++);
  const info = await withTimeout(
    evalJs(`(() => {
      const el = document.getElementById("verify-results");
      if (!el) return { ok: false };
      return {
        ok: true,
        total: Number(el.dataset.total),
        missing: el.dataset.missing,
        rendered: document.querySelectorAll("[data-verify-id]").length,
        fails: [...document.querySelectorAll("[data-demo-fail]")].map(e => e.dataset.demoFail + ": " + e.textContent.slice(0, 120)),
      };
    })()`),
    15000,
    "verify page evaluate"
  );
  if (!info.ok) fails.push("verify page: #verify-results 不存在");
  else {
    if (info.total !== comps.length) fails.push(`verify total=${info.total} registry=${comps.length}`);
    if (info.missing !== "none") fails.push(`verify missing demos: ${info.missing}`);
    if (info.rendered !== comps.length) fails.push(`verify rendered=${info.rendered} expected=${comps.length}`);
    for (const f of info.fails) fails.push(`verify demo error: ${f}`);
  }
} catch (e) {
  fails.push("verify page: " + e.message);
}

// 2) 逐路由
for (const c of comps) {
  try {
    await goto("components/" + c.id, n++);
    const r = await withTimeout(
      evalJs(`(() => {
        const body = document.body.innerText;
        const demo = document.querySelector(".docs-body .docs-demo");
        return {
          title: body.includes(${JSON.stringify(c.zh)}),
          demo: !!demo && demo.innerText.trim().length > 0 || !!demo?.querySelector("[data-slot]"),
          draft: body.includes("草稿 · 未实现"),
        };
      })()`),
      12000,
      c.id
    );
    if (!r.demo || !r.title || r.draft) fails.push(`components/${c.id} demo=${r.demo} title=${r.title} draftBadge=${r.draft}`);
  } catch (e) {
    fails.push(`components/${c.id}: ${e.message}`);
  }
}
for (const h of ["", "themes", "tokens", "motion", "glass", "lexicon", "migrate", "links"]) {
  try {
    await goto(h, n++);
    const ok = await withTimeout(evalJs(`document.querySelector(".docs-body")?.innerText.trim().length > 0`), 12000, h || "home");
    if (!ok) fails.push(`${h || "home"}: empty body`);
  } catch (e) {
    fails.push(`${h || "home"}: ${e.message}`);
  }
}

// 3) 动效库（#/motion）：每条必须有 live 舞台、来源/许可、何时用·别用、reduced-motion 说明与可看源码
try {
  await goto("motion", n++);
  const g = await withTimeout(
    evalJs(`(() => {
      const cards = [...document.querySelectorAll("[data-motion-id]")];
      return cards.map(c => ({
        id: c.dataset.motionId,
        stage: !!c.querySelector("[data-motion-stage]")?.childElementCount,
        src: !!c.querySelector(".motion-card__src pre")?.textContent.trim(),
        meta: [...c.querySelectorAll(".motion-card__meta dt")].map(d => d.textContent.trim()).join("|"),
        live: !!c.querySelector(".motion-card__stage")?.getBoundingClientRect().width,
      }));
    })()`),
    15000,
    "motion gallery"
  );
  if (g.length < 8) fails.push(`motion gallery: ${g.length} 条 < 8`);
  for (const c of g) {
    if (!c.stage) fails.push(`motion/${c.id}: 无 live 预览`);
    if (!c.src) fails.push(`motion/${c.id}: 无源码`);
    if (!/何时用/.test(c.meta) || !/别用/.test(c.meta) || !/reduced-motion/.test(c.meta) || !/来源/.test(c.meta))
      fails.push(`motion/${c.id}: 元信息缺项 (${c.meta})`);
    if (!c.live) fails.push(`motion/${c.id}: 舞台不可见`);
  }
} catch (e) {
  fails.push("motion gallery: " + e.message);
}

// 4) 友链（#/links）：≥4 组、每组有卡片、每条有名称/链接/一句话
try {
  await goto("links", n++);
  const l = await withTimeout(
    evalJs(`(() => {
      const box = document.getElementById("links-groups");
      if (!box) return { ok: false };
      const groups = [...box.querySelectorAll("[data-link-group]")].map(s => ({
        id: s.dataset.linkGroup,
        cards: [...s.querySelectorAll(".links-card")].map(a => ({
          href: a.getAttribute("href") || "",
          name: a.querySelector(".links-card__name")?.textContent.trim() || "",
          note: a.querySelector(".links-card__note")?.textContent.trim() || "",
        })),
      }));
      return { ok: true, groups };
    })()`),
    15000,
    "links page"
  );
  if (!l.ok) fails.push("links page: #links-groups 不存在");
  else {
    if (l.groups.length < 4) fails.push(`links: ${l.groups.length} 组 < 4`);
    let total = 0;
    for (const g of l.groups) {
      if (!g.cards.length) fails.push(`links/${g.id}: 无卡片`);
      for (const c of g.cards) {
        total++;
        if (!/^https?:\/\//.test(c.href)) fails.push(`links/${g.id}: 链接非法 ${c.href}`);
        if (!c.name || !c.note) fails.push(`links/${g.id}: 条目缺名称或一句话 (${c.name})`);
      }
    }
    console.log(`links: ${l.groups.length} 组 / ${total} 条`);
  }
} catch (e) {
  fails.push("links page: " + e.message);
}

if (exceptions.length) fails.push(...exceptions.slice(0, 10).map((e) => "exception: " + e));

ws.close();
proc.kill();
server?.close();
try { rmSync(profile, { recursive: true, force: true }); } catch {}

console.log(`checked ${n} routes (registry ${comps.length} components), ${fails.length} failed`);
for (const f of fails) console.log("  FAIL " + f);
process.exit(fails.length ? 1 : 0);
