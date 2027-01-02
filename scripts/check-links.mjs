// check-links: 对 `#/links` 页（apps/docs/src/links-data.ts）的每条外链查活链。
//   node scripts/check-links.mjs            # 逐条 HEAD，≥400 或 HEAD 不被支持时 GET 兜底；结果表 + 死链数
//   node scripts/check-links.mjs --quiet    # 只打汇总与死链
// 说明：抖音站内搜索不支持 HEAD（固定 404）但 GET 200，故记录「HEAD 404 → GET 200」这类兜底结果；
//       判定标准：HEAD 或兜底 GET 任一 < 400 即活链。不访问本地/私有网络。
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dataPath = path.join(root, "apps/docs/src/links-data.ts");
const quiet = process.argv.includes("--quiet");

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0 Safari/537.36";
const TIMEOUT = 15000;
const ATTEMPTS = 3;
const CONCURRENCY = 3;

const { LINK_GROUPS } = await import(pathToFileURL(dataPath).href);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function req(url, method) {
  const res = await fetch(url, {
    method,
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT),
    headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
  });
  // 只读状态即丢弃 body，避免拉大页面
  if (res.body) { try { await res.body.cancel(); } catch {} }
  return { status: res.status, finalUrl: res.url };
}

async function probe(item) {
  let last = "";
  for (let i = 0; i < ATTEMPTS; i++) {
    try {
      const h = await req(item.url, "HEAD");
      if (h.status < 400) return { ...item, status: h.status, via: "HEAD", finalUrl: h.finalUrl, ok: true };
      // HEAD 被拒：GET 兜底（抖音等对 HEAD 返回 404/403）
      const g = await req(item.url, "GET");
      if (g.status < 400) return { ...item, status: g.status, via: `HEAD ${h.status} → GET`, finalUrl: g.finalUrl, ok: true };
      last = `HEAD ${h.status} / GET ${g.status}`;
    } catch (e) {
      last = `ERR ${e?.name === "TimeoutError" ? "timeout" : String(e?.message || e).slice(0, 60)}`;
    }
    if (i < ATTEMPTS - 1) await sleep(1200 * (i + 1));
  }
  return { ...item, status: 0, via: last, finalUrl: item.url, ok: false };
}

const all = LINK_GROUPS.flatMap((g) => g.items.map((it) => ({ ...it, group: g.zh })));
const results = [];
let cursor = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (cursor < all.length) {
      const item = all[cursor++];
      const r = await probe(item);
      results.push(r);
      if (!quiet) console.log(`${r.ok ? "OK  " : "DEAD"} ${String(r.status).padEnd(3)} ${r.via.padEnd(18)} ${r.url}${r.finalUrl && r.finalUrl !== r.url ? `  → ${r.finalUrl}` : ""}`);
    }
  })
);

const dead = results.filter((r) => !r.ok);
const byVia = results.reduce((m, r) => { const k = r.via.split(" ")[0] + (r.via.includes("GET") ? "+GET" : ""); m[k] = (m[k] || 0) + 1; return m; }, {});
console.log(`\ncheck-links: ${LINK_GROUPS.length} 组 / ${results.length} 条，死链 ${dead.length} 条；方式分布 ${JSON.stringify(byVia)}`);
for (const d of dead) console.log(`  DEAD [${d.group}] ${d.name} ${d.url} — ${d.via}`);
process.exit(dead.length ? 1 : 0);
