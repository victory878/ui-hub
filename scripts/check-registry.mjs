// check-registry: registry/components.json ↔ ia.json ↔ 源文件 ↔ demo 的一致性
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const errors = [];
const fail = (msg) => errors.push(msg);

const reg = JSON.parse(read("registry/components.json"));
const ia = JSON.parse(read("apps/docs/src/ia.json"));
const tokens = JSON.parse(read("packages/tokens/tokens.json"));
const semantic = tokens.tiers.semantic;
const demoTs = read("apps/docs/src/demos.tsx");
const demoExtraPath = path.join(root, "apps/docs/src/demos-extra.tsx");
const demoExtra = fs.existsSync(demoExtraPath) ? fs.readFileSync(demoExtraPath, "utf8") : "";
const demoGlassPath = path.join(root, "apps/docs/src/demos-glass.tsx");
const demoGlass = fs.existsSync(demoGlassPath) ? fs.readFileSync(demoGlassPath, "utf8") : "";

const comps = reg.components || [];
const ids = comps.map((c) => c.id);
const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dup.length) fail(`registry 重复 id: ${[...new Set(dup)].join(", ")}`);

const REQUIRED = ["id", "name", "zh", "layer", "status", "source", "demo", "owner"];
const ARR = ["variants", "tones", "sizes", "parts", "replaces", "zhAliases", "usedBy", "materials"];
const LAYERS = new Set(["ui", "pattern", "layout"]);
const STATUS = new Set(["beta", "draft"]);

const idset = new Set(ids);
for (const c of comps) {
  for (const f of REQUIRED) if (!(f in c)) fail(`${c.id}: 缺字段 ${f}`);
  for (const f of ARR) if (f in c && !Array.isArray(c[f])) fail(`${c.id}: ${f} 必须是数组`);
  if (!LAYERS.has(c.layer)) fail(`${c.id}: 非法 layer ${c.layer}`);
  if (!STATUS.has(c.status)) fail(`${c.id}: 非法 status ${c.status}`);
  if (c.demo !== `/components/${c.id}`) fail(`${c.id}: demo 应为 /components/${c.id}，实际 ${c.demo}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id)) fail(`${c.id}: id 应为 kebab-case`);
  for (const r of c.replaces || []) if (typeof r !== "string" || !r) fail(`${c.id}: replaces 项非法`);
  // 源文件存在
  const srcPath = path.join(root, c.source);
  if (!fs.existsSync(srcPath)) fail(`${c.id}: source 不存在 ${c.source}`);
  else if (!/\.(tsx?|jsx?)$/.test(c.source)) fail(`${c.id}: source 应指向组件源文件 ${c.source}`);
  // beta 必须有 demo 实现
  if (c.status === "beta") {
    const keyRe = new RegExp(`^\\s{2}["']?${c.id.replace(/[-]/g, "\\-")}["']?\\s*:`, "m");
    if (!keyRe.test(demoTs) && !keyRe.test(demoExtra) && !keyRe.test(demoGlass)) fail(`${c.id}: beta 但 demos 中无对应条目`);
  }
}

// ia.json 覆盖检查
const iaSlugs = ia.groups.flatMap((g) => g.pages.map((p) => p.slug));
const iaDup = iaSlugs.filter((s, i) => iaSlugs.indexOf(s) !== i);
if (iaDup.length) fail(`ia.json 重复 slug: ${[...new Set(iaDup)].join(", ")}`);
for (const s of iaSlugs) if (!idset.has(s)) fail(`ia.json slug 不在 registry: ${s}`);
for (const id of ids) if (!iaSlugs.includes(id)) fail(`registry id 不在 ia.json: ${id}`);
for (const g of ia.groups) for (const p of g.pages) {
  const c = comps.find((x) => x.id === p.slug);
  if (c && p.comp !== c.id) fail(`ia.json ${p.slug} 的 comp 字段应为 ${c.id}，实际 ${p.comp}`);
  if (c && c.zh !== p.zh) fail(`${p.slug}: ia.zh(${p.zh}) 与 registry.zh(${c.zh}) 不一致`);
}

// materialContract（12-liquid-glass.md）
const mc = reg.materialContract;
if (!mc || !mc.glass) fail("registry 缺 materialContract.glass（Phase A 同步项）");
else {
  for (const k of mc.glass.tokens || []) if (!(k in semantic)) fail(`materialContract.glass.tokens 引用了不存在的 semantic 键: ${k}`);
  const glassTokens = Object.keys(semantic).filter((k) => k.startsWith("glass."));
  for (const k of glassTokens) if (!(mc.glass.tokens || []).includes(k)) fail(`materialContract.glass.tokens 缺 ${k}`);
  for (const t of mc.glass.tier1 || []) if (!idset.has(t)) fail(`materialContract.glass.tier1 引用了不存在的组件 id: ${t}`);
  const specPath = mc.glass.spec && path.join(root, mc.glass.spec);
  if (!specPath || !fs.existsSync(specPath)) fail(`materialContract.glass.spec 不存在: ${mc.glass.spec}`);
  const lim = mc.glass.limits || {};
  if (lim.maxConcurrent !== 2) fail("materialContract.glass.limits.maxConcurrent 应为 2");
  if (lim.dprCap !== 1.5) fail("materialContract.glass.limits.dprCap 应为 1.5");
  for (const n of ["glass-tab-bar", "glass-slide-to-confirm", "glass-action-button"]) {
    if (!(mc.glass.plannedNew || []).includes(n)) fail(`materialContract.glass.plannedNew 缺 ${n}`);
  }
  // Phase A core 落点：文件存在 + 常量与 core 源码同步
  const core = mc.glass.core || {};
  for (const k of ["spring", "renderer", "capabilities", "css", "notice", "license"]) {
    const rel = core[k];
    if (!rel) fail(`materialContract.glass.core 缺 ${k}`);
    else if (!fs.existsSync(path.join(root, rel))) fail(`materialContract.glass.core.${k} 文件不存在: ${rel}`);
  }
  if (core.page !== "#/glass") fail("materialContract.glass.core.page 应为 #/glass");
  const expectedPresets = mc.glass.springPresets || {};
  for (const name of ["snappy", "fluid", "heavy"]) {
    const p = expectedPresets[name];
    if (!p) { fail(`materialContract.glass.springPresets 缺 ${name}`); continue; }
    for (const f of ["mass", "stiffness", "damping", "cssEase"]) {
      if (p[f] === undefined) fail(`materialContract.glass.springPresets.${name} 缺 ${f}`);
    }
  }
  const springFile = core.spring ? path.join(root, core.spring) : null;
  if (springFile && fs.existsSync(springFile)) {
    const src = fs.readFileSync(springFile, "utf8");
    for (const name of ["snappy", "fluid", "heavy"]) {
      const p = expectedPresets[name];
      if (!p) continue;
      const re = new RegExp(`${name}:\\s*\\{\\s*mass:\\s*([\\d.]+),\\s*stiffness:\\s*([\\d.]+),\\s*damping:\\s*([\\d.]+),\\s*cssEase:\\s*"([^"]+)"`);
      const m = re.exec(src);
      if (!m) { fail(`spring.ts 未找到 ${name} 档位定义`); continue; }
      if (Number(m[1]) !== p.mass || Number(m[2]) !== p.stiffness || Number(m[3]) !== p.damping) {
        fail(`spring.ts ${name} 常数（mass ${m[1]} / k ${m[2]} / c ${m[3]}）与 registry（${p.mass}/${p.stiffness}/${p.damping}）不一致`);
      }
      if (m[4] !== p.cssEase) fail(`spring.ts ${name}.cssEase "${m[4]}" 与 registry "${p.cssEase}" 不一致`);
    }
  }
  const capsFile = core.capabilities ? path.join(root, core.capabilities) : null;
  if (capsFile && fs.existsSync(capsFile)) {
    const src = fs.readFileSync(capsFile, "utf8");
    for (const k of ["maxConcurrent", "maxSide", "maxViewportRatio", "dprCap", "minDeviceMemory", "minHardwareConcurrency", "cssBlurBudget", "cssBlurBudgetWeak"]) {
      const m = new RegExp(`${k}:\\s*([\\d.]+)`).exec(src);
      if (!m) { fail(`glass.ts GLASS_LIMITS 缺 ${k}`); continue; }
      if (Number(m[1]) !== lim[k]) fail(`glass.ts GLASS_LIMITS.${k}=${m[1]} 与 registry limits.${k}=${lim[k]} 不一致`);
    }
  }
  // Phase B：第一梯队 material="glass" 变体 + 3 个独立玻璃组件
  const pb = mc.glass.phaseB || {};
  for (const k of ["css", "hook"]) {
    if (!pb[k]) fail(`materialContract.glass.phaseB 缺 ${k}`);
    else if (!fs.existsSync(path.join(root, pb[k]))) fail(`materialContract.glass.phaseB.${k} 文件不存在: ${pb[k]}`);
  }
  for (const id of ["glass-tab-bar", "glass-slide-to-confirm", "glass-action-button"]) {
    if (!(pb.newComponents || []).includes(id)) fail(`materialContract.glass.phaseB.newComponents 缺 ${id}`);
    const c = comps.find((x) => x.id === id);
    if (!c) { fail(`registry 缺 Phase B 新组件 ${id}`); continue; }
    if (c.status !== "beta") fail(`${id}: Phase B 新组件应为 beta`);
    if (!(c.materials || []).includes("glass")) fail(`${id}: materials 应含 "glass"`);
    if (!(c.source || "").startsWith("packages/ui/src/components/")) fail(`${id}: source 应指向 packages/ui/src/components/`);
  }
  for (const t of mc.glass.tier1 || []) {
    const c = comps.find((x) => x.id === t);
    if (c && !(c.materials || []).includes("glass")) fail(`${t}: tier1 组件 materials 应含 "glass"`);
  }
  // Phase C：glass.brand 第 9 键 + 第二梯队 6 个 + DropdownMenu
  const pc = mc.glass.phaseC || {};
  for (const k of ["brand", "brandToken", "css"]) {
    if (!pc[k]) fail(`materialContract.glass.phaseC 缺 ${k}`);
  }
  if (pc.brand && !(pc.brand in semantic)) fail(`materialContract.glass.phaseC.brand 不在 semantic: ${pc.brand}`);
  if (pc.brandToken && pc.brand !== "glass.brand") fail("materialContract.glass.phaseC.brand 应为 glass.brand");
  if (pc.css && !fs.existsSync(path.join(root, pc.css))) fail(`materialContract.glass.phaseC.css 不存在: ${pc.css}`);
  if ((mc.glass.tokens || []).indexOf("glass.brand") === -1) fail("materialContract.glass.tokens 缺 glass.brand");
  for (const t of mc.glass.tier2 || []) {
    const c = comps.find((x) => x.id === t);
    if (!c) { fail(`materialContract.glass.tier2 引用了不存在的组件 id: ${t}`); continue; }
    if (!(c.materials || []).includes("glass")) fail(`${t}: tier2 组件 materials 应含 "glass"`);
  }
  for (const id of pc.newComponents || []) {
    const c = comps.find((x) => x.id === id);
    if (!c) { fail(`registry 缺 Phase C 新组件 ${id}`); continue; }
    if (c.status !== "beta") fail(`${id}: Phase C 新组件应为 beta`);
    if (!(c.materials || []).includes("glass")) fail(`${id}: materials 应含 "glass"`);
    if (!(c.source || "").startsWith("packages/ui/src/components/")) fail(`${id}: source 应指向 packages/ui/src/components/`);
  }
  if (!(pc.newComponents || []).includes("dropdown-menu")) fail("materialContract.glass.phaseC.newComponents 缺 dropdown-menu");
  const buttonSel = (comps.find((x) => x.id === "button") || {}).source || "";
  const inputSel = (comps.find((x) => x.id === "input") || {}).source || "";
  if (!buttonSel.includes("Button.tsx")) fail("ButtonGroup 应登记在 packages/ui/src/components/Button.tsx");
  if (!inputSel.includes("Input.tsx")) fail("Search 应登记在 packages/ui/src/components/Input.tsx");
  // Phase G：CSS 玻璃面数量预算（cssBlurBudget + .uh-glass--flat + scheduler）
  const pg = mc.glass.phaseG || {};
  for (const k of ["budgetKey", "flatClass", "scheduler", "css", "hook"]) {
    if (!pg[k]) fail(`materialContract.glass.phaseG 缺 ${k}`);
  }
  if (pg.budgetKey !== "cssBlurBudget") fail("materialContract.glass.phaseG.budgetKey 应为 cssBlurBudget");
  if (lim.cssBlurBudget === undefined) fail("materialContract.glass.limits 缺 cssBlurBudget");
  else if (pg.budget !== lim.cssBlurBudget) fail(`phaseG.budget=${pg.budget} 与 limits.cssBlurBudget=${lim.cssBlurBudget} 不一致`);
  if (pg.budgetWeakKey !== "cssBlurBudgetWeak") fail("materialContract.glass.phaseG.budgetWeakKey 应为 cssBlurBudgetWeak");
  if (lim.cssBlurBudgetWeak === undefined) fail("materialContract.glass.limits 缺 cssBlurBudgetWeak");
  else if (pg.budgetWeak !== lim.cssBlurBudgetWeak) fail(`phaseG.budgetWeak=${pg.budgetWeak} 与 limits.cssBlurBudgetWeak=${lim.cssBlurBudgetWeak} 不一致`);
  if (pg.budgetFn && capsFile && fs.existsSync(capsFile)) {
    if (!fs.readFileSync(capsFile, "utf8").includes(pg.budgetFn)) fail(`glass.ts 缺 ${pg.budgetFn}`);
    const hookSrc = pg.hook && fs.existsSync(path.join(root, pg.hook)) ? fs.readFileSync(path.join(root, pg.hook), "utf8") : "";
    if (!hookSrc.includes(pg.budgetFn)) fail(`${pg.hook} 未调用 ${pg.budgetFn}`);
  }
  for (const k of ["scheduler", "css", "hook"]) {
    if (pg[k] && !fs.existsSync(path.join(root, pg[k]))) fail(`materialContract.glass.phaseG.${k} 文件不存在: ${pg[k]}`);
  }
  if (pg.scheduler && fs.existsSync(path.join(root, pg.scheduler))) {
    const src = fs.readFileSync(path.join(root, pg.scheduler), "utf8");
    if (!src.includes("cssBlurBudget")) fail("glass-budget.ts 未引用 GLASS_LIMITS.cssBlurBudget");
    if (!src.includes("IntersectionObserver")) fail("glass-budget.ts 未使用 IntersectionObserver");
  }
  const glassCssFile = pg.css ? path.join(root, pg.css) : null;
  if (glassCssFile && fs.existsSync(glassCssFile)) {
    const src = fs.readFileSync(glassCssFile, "utf8");
    if (pg.flatClass && !src.includes(`.${pg.flatClass}`)) fail(`glass.css 缺 .${pg.flatClass} 规则`);
  }
  if (pg.hook && fs.existsSync(path.join(root, pg.hook))) {
    const src = fs.readFileSync(path.join(root, pg.hook), "utf8");
    if (!src.includes("registerGlassBlurSurface")) fail("glass-material.ts 未接入 registerGlassBlurSurface");
  }
}

const beta = comps.filter((c) => c.status === "beta").length;
if (comps.length !== 61) fail(`registry 应有 61 个组件，实际 ${comps.length}`);

if (errors.length) {
  console.error(`check-registry: ${errors.length} 个错误`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check-registry: OK — ${comps.length} 组件（beta ${beta} / draft ${comps.length - beta}），ia ${iaSlugs.length} slug 对齐，materialContract.glass 已登记`);
