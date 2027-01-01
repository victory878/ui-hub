// check-layers: 依赖方向 pages → patterns → ui → core → tokens 只向下；禁 @ui-sdk / tailwind 依赖
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (msg) => errors.push(msg);

const LAYERS = [
  { key: "tokens", rank: 0, dirs: ["packages/tokens"] },
  { key: "core", rank: 1, dirs: ["packages/core/src"] },
  { key: "ui", rank: 2, dirs: ["packages/ui/src"] },
  { key: "patterns", rank: 3, dirs: ["packages/patterns/src"] },
  { key: "pages", rank: 4, dirs: ["apps/docs/src"] },
];
const layerOfFile = (rel) => {
  const norm = rel.split(path.sep).join("/");
  for (const l of LAYERS) for (const d of l.dirs) if (norm.startsWith(`${d}/`) || norm === d) return l;
  return null;
};
const layerOfSpecifier = (spec, fromRel) => {
  const m = /^@ui-hub\/([a-z-]+)/.exec(spec);
  if (m) return LAYERS.find((l) => l.key === m[1]) || { key: m[1], rank: -1 };
  if (spec.startsWith(".")) {
    const baseDir = path.dirname(path.join(root, fromRel));
    const abs = path.resolve(baseDir, spec.split("?")[0]);
    return layerOfFile(path.relative(root, abs));
  }
  return null; // bare package (react 等)
};

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?|mjs|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

const files = LAYERS.flatMap((l) => l.dirs.map((d) => path.join(root, d))).flatMap((d) => walk(d));
const importRe = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

let edges = 0;
for (const abs of files) {
  const rel = path.relative(root, abs);
  const norm = rel.split(path.sep).join("/");
  const self = layerOfFile(rel);
  if (!self) continue;
  const ext = path.extname(abs);

  if (ext === ".css") {
    // CSS 里的 @import 只允许向更低的层或同层
    const css = fs.readFileSync(abs, "utf8");
    for (const m of css.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)) {
      const target = layerOfSpecifier(m[1], rel);
      if (target && target.rank > self.rank) fail(`${norm} 反向依赖 CSS: ${m[1]}`);
      edges++;
    }
    if (/@tailwind\b/.test(css)) fail(`${norm} 出现 @tailwind（Token 契约禁止）`);
    continue;
  }

  const src = fs.readFileSync(abs, "utf8");
  for (const m of src.matchAll(importRe)) {
    const spec = m[1] || m[2];
    if (!spec) continue;
    if (/^@ui-sdk\//.test(spec)) fail(`${norm} 引入 @ui-sdk（12-liquid-glass.md 明确不引入 beta 包）`);
    if (/^tailwindcss|^@tailwindcss\//.test(spec)) fail(`${norm} 引入 tailwindcss（违反 token 契约）`);
    const target = layerOfSpecifier(spec, rel);
    if (!target) continue;
    edges++;
    if (target.rank === -1) fail(`${norm} 引用了未定义层: ${spec}`);
    else if (self.key === "tokens" && target.rank > 0) fail(`${norm} tokens 层不允许依赖任何包: ${spec}`);
    else if (target.rank > self.rank) fail(`${norm}（${self.key}）反向依赖 ${target.key}: ${spec}`);
  }
}

// 根 package.json 不得出现 tailwind / @ui-sdk
const pkgRaw = fs.readFileSync(path.join(root, "package.json"), "utf8");
const pkg = JSON.parse(pkgRaw);
for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
  for (const dep of Object.keys(pkg[field] || {})) {
    if (/^@ui-sdk\//.test(dep) || /tailwind/.test(dep)) fail(`package.json ${field} 含禁止依赖: ${dep}`);
  }
}

if (errors.length) {
  console.error(`check-layers: ${errors.length} 个错误`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check-layers: OK — ${files.length} 文件 / ${edges} 条依赖全部向下，无 @ui-sdk / tailwind`);
