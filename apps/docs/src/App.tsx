import * as React from "react";
import ia from "./ia.json";
import registry from "../../../registry/components.json";
import tokens from "../../../packages/tokens/tokens.json";
import demos from "./demos";
import GlassLab from "./GlassLab";
import MotionGallery from "./MotionGallery";
import LinksPage from "./LinksPage";
import { Badge, Button, Card, Input, Progress, Row, Skeleton, Spinner, Stack, StatusBadge } from "@ui-hub/ui";

type Comp = {
  id: string; name: string; zh: string; layer: string; status: string;
  variants?: string[]; tones?: string[]; sizes?: string[]; parts?: string[];
  source: string; demo?: string; replaces?: string[]; zhAliases?: string[]; tokens?: string[]; materials?: string[];
};
const comps = (registry as { components: Comp[] }).components;
const themeNames = Object.keys((tokens as { themes: Record<string, { description?: string; overrides: Record<string, string> }> }).themes);
const themeMeta = (tokens as { themes: Record<string, { description?: string; overrides: Record<string, string> }> }).themes;
const densityNames = Object.keys((tokens as { density: Record<string, string> }).density);
const semantic = (tokens as { tiers: { semantic: Record<string, string> } }).tiers.semantic;

type Route =
  | { kind: "home" }
  | { kind: "themes" }
  | { kind: "tokens" }
  | { kind: "lexicon" }
  | { kind: "migrate" }
  | { kind: "motion" }
  | { kind: "links" }
  | { kind: "glass" }
  | { kind: "verify" }
  | { kind: "component"; slug: string };

const implementedCount = comps.filter((c) => !!demos[c.id]).length;

function parseRoute(hash: string): Route {
  const h = hash.replace(/^#\/?/, "");
  if (!h) return { kind: "home" };
  if (h === "themes") return { kind: "themes" };
  if (h === "tokens") return { kind: "tokens" };
  if (h === "lexicon") return { kind: "lexicon" };
  if (h === "migrate") return { kind: "migrate" };
  if (h === "motion") return { kind: "motion" };
  if (h === "links") return { kind: "links" };
  if (h === "glass") return { kind: "glass" };
  if (h === "verify") return { kind: "verify" };
  const m = h.match(/^components\/(.+)$/);
  if (m) return { kind: "component", slug: m[1] };
  return { kind: "home" };
}

const EXTRA = [
  { slug: "", zh: "总览", path: "#/" },
  { slug: "themes", zh: "主题 · 风格参照", path: "#/themes" },
  { slug: "tokens", zh: "令牌", path: "#/tokens" },
  { slug: "motion", zh: "动效 · Motion", path: "#/motion" },
  { slug: "glass", zh: "液态玻璃 · Glass", path: "#/glass" },
  { slug: "lexicon", zh: "命名语言", path: "#/lexicon" },
  { slug: "migrate", zh: "迁移映射", path: "#/migrate" },
  { slug: "links", zh: "友链 · Links", path: "#/links" },
];

const LEXICON: Array<[string, string, string]> = [
  ["Shell.Sidebar", "侧栏", "app-admin/src/admin/layout/AdminSidebar.tsx"],
  ["Shell.Topbar", "顶栏", "app-admin/src/admin/layout/AdminTopbar.tsx"],
  ["Shell.Content", "内容区", ".admin-content-scope"],
  ["Region.PageHeader", "页头", "PageHeader / MtcPageHeader"],
  ["Region.FilterBar", "筛选条", "FilterBar / MtcFilterBar"],
  ["Region.Toolbar", "工具栏", "MtcPageToolbar"],
  ["Region.DataTable", "数据表", "MtcDataTable"],
  ["Region.PageState", "页状态", "MtcPageState"],
  ["Region.ReadoutStrip", "读数列", "readout-strip.css"],
  ["Region.BulkBar", "批量操作条", "bulkbar.css"],
  ["Region.Detail", "详情栏", "detail.css"],
  ["Region.Toc", "目录", "toc.css"],
];

const MIGRATE: Array<[string, string]> = [
  ["components/ui/button.tsx", "@ui-hub/ui Button"],
  ["components/ui/badge.tsx", "@ui-hub/ui Badge"],
  ["components/ui/card.tsx", "@ui-hub/ui Card"],
  ["components/ui/input.tsx", "@ui-hub/ui Input"],
  ["components/ui/sheet.tsx", "@ui-hub/ui Drawer（计划）"],
  ["mtc-design-system/MtcButton.tsx", "@ui-hub/ui Button"],
  ["mtc-design-system/MtcDataTable.tsx", "@ui-hub/patterns DataTable"],
  ["mtc-design-system/MtcPageHeader.tsx", "@ui-hub/patterns PageHeader"],
  ["design-system/primitives/PageHeader.tsx", "@ui-hub/patterns PageHeader"],
  ["design-system/primitives/EmptyState.tsx", "@ui-hub/ui EmptyState"],
  ["design-system/primitives/StatusBadge.tsx", "@ui-hub/ui StatusBadge"],
  ["app-style/patterns/page-head.css", "@ui-hub/patterns PageHeader"],
];

function ThemeStrip() {
  return (
    <Stack gap={3}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <Button size="sm">主按钮</Button>
        <Button size="sm" variant="soft">柔和</Button>
        <Button size="sm" variant="outline">描边</Button>
        <Badge tone="brand">徽章</Badge>
        <StatusBadge tone="success">在读</StatusBadge>
      </div>
      <Input placeholder="输入框…" />
      <Card style={{ padding: "var(--uh-pad-card)" }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>卡片标题</div>
        <div style={{ fontSize: 12, color: "var(--uh-fg-muted)" }}>圆角 / 阴影 / 间距都会随 token 变。</div>
      </Card>
    </Stack>
  );
}

export function App() {
  const [hash, setHash] = React.useState(() => window.location.hash || "#/");
  const [theme, setTheme] = React.useState(itemsIncludes(themeNames, "lumen") ? "lumen" : themeNames[0]);
  const [density, setDensity] = React.useState("comfortable");
  const [q, setQ] = React.useState("");
  const [inspect, setInspect] = React.useState(() => new URLSearchParams(location.search).has("inspect"));
  const [tip, setTip] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onHash = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-uh-theme", theme);
    document.documentElement.setAttribute("data-uh-density", density);
  }, [theme, density]);

  React.useEffect(() => {
    if (!inspect) { setTip(null); return; }
    const onMove = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-slot]") as HTMLElement | null;
      if (!el) { setTip(null); return; }
      const slot = el.getAttribute("data-slot") || "";
      const variant = el.getAttribute("data-variant");
      const entry = comps.find((c) => c.id === slot || (c.parts || []).includes(slot));
      const head = entry ? `${entry.zh} · ${entry.name}` : "未登记";
      setTip(`${head} · [data-slot=${slot}]${variant ? ` · 变体 ${variant}` : ""} · ${entry?.source ?? "?"}`);
    };
    document.addEventListener("mousemove", onMove);
    return () => document.removeEventListener("mousemove", onMove);
  }, [inspect]);

  const route = parseRoute(hash);

  const query = q.trim().toLowerCase();
  const match = (s: string) => !query || s.toLowerCase().includes(query);
  const visibleGroups = ia.groups
    .map((g) => ({
      ...g,
      pages: g.pages.filter((p) => match(p.zh) || match(p.slug) || match(g.zh)),
    }))
    .filter((g) => g.pages.length > 0);

  return (
    <div className="docs">
      <aside className="docs-side">
        <div className="docs-brand"><span className="docs-brand__dot" />ui-hub 前端总站</div>
        <nav>
          {EXTRA.map((x) => (
            <a key={x.slug} className="docs-link" href={x.path} data-active={hash === x.path || (x.slug === "" && route.kind === "home")}>
              <span>{x.zh}</span>
            </a>
          ))}
          {visibleGroups.map((g) => (
            <div className="docs-group" key={g.id}>
              <div className="docs-group__title">{g.zh}</div>
              {g.pages.map((p) => {
                const comp = comps.find((c) => c.id === p.comp);
                return (
                  <a key={p.slug} className="docs-link" href={`#/components/${p.slug}`} data-active={route.kind === "component" && route.slug === p.slug}>
                    <span>{p.zh}{comp?.status !== "beta" ? <span style={{ opacity: 0.5 }}> · 草</span> : null}</span>
                    <span className="docs-link__en">{p.comp}</span>
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <main className="docs-main">
        <div className="docs-top">
          <input className="docs-search" placeholder="搜组件 / 中文名（表格、弹窗…）" value={q} onChange={(e) => setQ(e.target.value)} />
          <span className="docs-top__spacer" />
          <label>主题
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              {themeNames.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label>密度
            <select value={density} onChange={(e) => setDensity(e.target.value)}>
              {densityNames.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <label><input type="checkbox" checked={inspect} onChange={(e) => setInspect(e.target.checked)} />标注</label>
        </div>

        <div className="docs-body">
          {route.kind === "home" && <Home />}
          {route.kind === "themes" && <Themes onPick={setTheme} theme={theme} />}
          {route.kind === "tokens" && <Tokens />}
          {route.kind === "lexicon" && <Lexicon />}
          {route.kind === "migrate" && <Migrate />}
          {route.kind === "motion" && <Motion />}
          {route.kind === "links" && <LinksPage />}
          {route.kind === "glass" && <GlassLab theme={theme} />}
          {route.kind === "verify" && <Verify />}
          {route.kind === "component" && <ComponentPage slug={route.slug} />}
        </div>
      </main>

      {inspect && <div className="inspect-tip">{tip ?? "悬停到组件上看标注"}</div>}
    </div>
  );
}

function itemsIncludes(arr: string[], x: string) { return arr.includes(x); }

class DemoBoundary extends React.Component<{ name: string; children: React.ReactNode }, { err: string | null }> {
  state: { err: string | null } = { err: null };
  static getDerivedStateFromError(e: unknown) { return { err: String((e as Error)?.message ?? e) }; }
  render() {
    if (this.state.err) return <div data-demo-fail={this.props.name}>{this.state.err}</div>;
    return this.props.children;
  }
}

/** 自动化验收入口：#/verify 一次性渲染全部组件 demo；scripts/check-docs.mjs 读 data 属性判定。 */
function Verify() {
  const missing = comps.filter((c) => !demos[c.id]).map((c) => c.id);
  return (
    <div id="verify-results" data-total={comps.length} data-missing={missing.length ? missing.join(",") : "none"}>
      {comps.map((c) => {
        const demo = demos[c.id];
        return (
          <div key={c.id} className="docs-demo" data-verify-id={c.id}>
            <DemoBoundary name={c.id}>{demo ? demo() : <span data-demo-missing={c.id} />}</DemoBoundary>
          </div>
        );
      })}
    </div>
  );
}

function Home() {
  return (
    <>
      <h1 className="docs-h1">ui-hub · 跨项目前端总站</h1>
      <p className="docs-sub">组件规则先定好，各项目用 theme 变形。左侧 {comps.length} 个条目里当前 {implementedCount} 个已实现（beta），其余为草稿。</p>
      <div className="docs-demo">
        <ThemeStrip />
      </div>
      <h2 className="docs-h2">风格参照（6 套）</h2>
      <p className="docs-muted">先挑一套参照开项目；都不合适再走「找参考 → 提炼 token → 入 themes」。去 <a href="#/themes" style={{ color: "var(--uh-brand)" }}>主题</a> 页看并排对比。</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {themeNames.map((t) => <Badge key={t} tone="info">{t}</Badge>)}
      </div>
    </>
  );
}

function Themes({ theme, onPick }: { theme: string; onPick: (t: string) => void }) {
  return (
    <>
      <h1 className="docs-h1">主题 · 风格参照</h1>
      <p className="docs-sub">同一套组件，只换 theme 文件（token 覆盖）。点卡片可把站点切到那套主题。</p>
      <div className="theme-grid">
        {themeNames.map((t) => (
          <div key={t} className="theme-card" data-active={theme === t} onClick={() => onPick(t)}>
            <div className="theme-card__cap">
              <strong>{t}</strong>
              <span style={{ color: "var(--uh-fg-muted)" }}>{Object.keys(themeMeta[t].overrides).length} 个覆盖</span>
            </div>
            <div className="theme-card__stage" data-uh-theme={t}>
              <ThemeStrip />
            </div>
            <div className="theme-card__cap" style={{ borderTop: "1px solid var(--uh-border-subtle)", borderBottom: 0 }}>
              {themeMeta[t].description}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Motion() {
  const primRaw = (tokens as unknown as { tiers?: { primitive?: { motion?: Record<string, Record<string, string>> } } }).tiers?.primitive?.motion ?? {};
  const rows = Object.entries(primRaw).flatMap(([group, map]) =>
    Object.entries(map || {}).map(([k, v]) => [`motion.${group}.${k}`, `--uh-motion-${group}-${k}`, String(v)] as [string, string, string])
  );
  const semanticMotion = Object.entries(semantic).filter(([k]) => k.startsWith("motion."));
  return (
    <>
      <h1 className="docs-h1">动效 · Motion</h1>
      <p className="docs-sub">动效是 token 不是手感：时长与缓动来自 <code>packages/tokens/tokens.json</code>，组件只引用 <code>--uh-motion-*</code>；设计说明见 <code>docs/design/11-motion.md</code>。</p>
      <h2 className="docs-h2">动效库（可看、可抄、有出处）</h2>
      <MotionGallery />
      <h2 className="docs-h2">基础动效原子</h2>
      <div className="docs-demo">
        <Stack gap={3}>
          <Row gap={3}>
            <Spinner />
            <Skeleton width="8rem" />
            <Badge tone="brand">徽章</Badge>
          </Row>
          <Progress indeterminate label="不定进度条" />
        </Stack>
      </div>
      <h2 className="docs-h2">时长与缓动（primitive，{rows.length} 个）</h2>
      <table className="docs-table">
        <thead><tr><th>键</th><th>CSS 变量</th><th>值</th></tr></thead>
        <tbody>
          {rows.map(([k, v, val]) => (
            <tr key={k}><td>{k}</td><td><code>{v}</code></td><td><code>{val}</code></td></tr>
          ))}
        </tbody>
      </table>
      <h2 className="docs-h2">语义别名（{semanticMotion.length} 个）</h2>
      <table className="docs-table">
        <thead><tr><th>键</th><th>CSS 变量</th><th>默认值</th></tr></thead>
        <tbody>
          {semanticMotion.map(([k, v]) => (
            <tr key={k}><td>{k}</td><td><code>--uh-{k.replace(/\./g, "-")}</code></td><td><code>{v}</code></td></tr>
          ))}
        </tbody>
      </table>
      <h2 className="docs-h2">约定</h2>
      <ul className="docs-muted">
        <li>进入用 fade/scale/slide，退出更快（120ms）；浮层（Popover/Tooltip/Drawer/Toast）统一走 <code>--uh-motion-fast</code> 与 <code>--uh-motion-ease-out</code>。</li>
        <li>进度、骨架屏、Spinner 用循环动画；加载态动画在 <code>prefers-reduced-motion: reduce</code> 下只保留静态形态。</li>
        <li>移焦、按压等交互态用 <code>--uh-motion-base</code> + <code>--uh-motion-ease</code>；不允许在组件里写死毫秒数。</li>
      </ul>
    </>
  );
}

function Tokens() {
  const entries = Object.entries(semantic);
  return (
    <>
      <h1 className="docs-h1">令牌（semantic 层，{entries.length} 个）</h1>
      <p className="docs-sub">生成器产物在 packages/tokens/dist/*.css；组件只用 --uh-* 语义令牌。</p>
      <table className="docs-table">
        <thead><tr><th>键</th><th>CSS 变量</th><th>默认值</th></tr></thead>
        <tbody>
          {entries.map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td><code>--uh-{k.replace(/\./g, "-")}</code></td>
              <td>{/^#|^rgb|^var\(/.test(v) ? <span className="theme-swatch" style={{ background: v.replace(/^var\((.+)\)$/, "var($1)") }} /> : null} <code>{v}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Lexicon() {
  return (
    <>
      <h1 className="docs-h1">命名语言</h1>
      <p className="docs-sub">说得出部位，改得准。格式 <code>区域.组件.变体</code>，如 <code>数据表.表头.冻结第一列</code>。</p>
      <table className="docs-table">
        <thead><tr><th>语法名</th><th>你说的</th><th>mtc 里的落点</th></tr></thead>
        <tbody>
          {LEXICON.map(([a, b, c]) => <tr key={a}><td><code>{a}</code></td><td>{b}</td><td><code>{c}</code></td></tr>)}
        </tbody>
      </table>
      <h2 className="docs-h2">四个句式</h2>
      <pre className="docs-pre">{`1. [区域.组件.部位] → 改成 [什么]
2. 只动 X，别碰 Y
3. 给我看 X 的 demo
4. 打开标注模式（?inspect=1）`}</pre>
    </>
  );
}

function Migrate() {
  return (
    <>
      <h1 className="docs-h1">迁移映射（mtc 试点）</h1>
      <p className="docs-sub">完整版见 docs/design/08-migration-mtc.md；这里是一张速查表。</p>
      <table className="docs-table">
        <thead><tr><th>旧</th><th>新</th></tr></thead>
        <tbody>
          {MIGRATE.map(([a, b]) => <tr key={a}><td><code>{a}</code></td><td><code>{b}</code></td></tr>)}
        </tbody>
      </table>
    </>
  );
}

function ComponentPage({ slug }: { slug: string }) {
  const comp = comps.find((c) => c.id === slug);
  const demo = demos[slug];
  if (!comp) return <p>未找到组件 {slug}</p>;
  const implemented = !!demo;
  return (
    <>
      <h1 className="docs-h1">{comp.zh} <span style={{ fontSize: "var(--uh-text-md)", color: "var(--uh-fg-subtle)", fontFamily: "var(--uh-font-mono)" }}>{comp.name}</span></h1>
      <div className="docs-meta">
        <Badge tone={implemented ? "success" : "neutral"}>{implemented ? "已实现 · beta" : "草稿 · 未实现"}</Badge>
        <Badge tone="info">{comp.layer}</Badge>
        {comp.zhAliases?.length ? <span className="docs-muted">也叫：{comp.zhAliases.join(" / ")}</span> : null}
      </div>

      <h2 className="docs-h2">Demo</h2>
      {implemented ? (
        <div className="docs-demo">{demo()}</div>
      ) : (
        <div className="docs-demo docs-muted">这个组件还在 registry 草稿里，等 Phase 2.5 补实现。</div>
      )}

      <h2 className="docs-h2">API / 元信息</h2>
      <table className="docs-table">
        <tbody>
          {comp.variants?.length ? <tr><th>variant</th><td>{comp.variants.map((v) => <code key={v} style={{ marginRight: 6 }}>{v}</code>)}</td></tr> : null}
          {comp.tones?.length ? <tr><th>tone</th><td>{comp.tones.map((v) => <code key={v} style={{ marginRight: 6 }}>{v}</code>)}</td></tr> : null}
          {comp.sizes?.length ? <tr><th>size</th><td>{comp.sizes.map((v) => <code key={v} style={{ marginRight: 6 }}>{v}</code>)}</td></tr> : null}
          {comp.parts?.length ? <tr><th>parts</th><td>{comp.parts.map((v) => <code key={v} style={{ marginRight: 6 }}>{v}</code>)}</td></tr> : null}
          <tr><th>源码</th><td><code>{comp.source}</code></td></tr>
          {comp.replaces?.length ? <tr><th>替换</th><td>{comp.replaces.map((v) => <div key={v}><code>{v}</code></div>)}</td></tr> : null}
        </tbody>
      </table>

      {comp.materials?.includes("glass") ? (
        <>
          <h2 className="docs-h2">液态玻璃材质 <Badge tone="info">material="glass"</Badge></h2>
          <p className="docs-muted">
            {comp.id.startsWith("glass-") ? "该组件固定为玻璃表面。" : "传 material=\"glass\" 启用；默认 solid。"}
            渲染层优先走 WebGL2 折射（同页 ≤2 层、单层 ≤480×480 且 ≤视口 25%、DPR ≤1.5）；
            无 WebGL2 / prefers-reduced-motion / deviceMemory&lt;4 / hardwareConcurrency&lt;4 / saveData / webglcontextlost
            时自动降级为 CSS 毛玻璃（<code>data-glass-mode="css"</code>）。详见 <a href="#/glass">#/glass 调试台</a> 与{" "}
            <code>docs/design/12-liquid-glass.md</code>。
          </p>
          <table className="docs-table">
            <tbody>
              <tr><th>tint · frost</th><td><code>--uh-glass-tint</code> · <code>--uh-glass-frost</code> — 玻璃底色与背板 blur 半径</td></tr>
              <tr><th>edge · highlight</th><td><code>--uh-glass-edge</code> · <code>--uh-glass-highlight</code> — 边缘描边强度与顶部高光</td></tr>
              <tr><th>refraction · dispersion</th><td><code>--uh-glass-refraction</code> · <code>--uh-glass-dispersion</code> — 折射强度与 RGB 色散（console / editorial 归 0）</td></tr>
              <tr><th>spring</th><td><code>--uh-glass-spring-stiffness</code> · <code>--uh-glass-spring-damping</code> — 交互回弹弹簧（三档见 <code>SPRING_PRESETS</code>）</td></tr>
            </tbody>
          </table>
          <p className="docs-muted">
            无障碍：<code>:focus-visible</code> 独立焦点环；状态不只靠动效；<code>prefers-reduced-transparency</code> 关闭模糊；<code>forced-colors</code> 用系统色 + 1px 边框。
            署名：liquid-glass（MIT，Bilal Abdullah Gürşen），见根目录 <code>NOTICE</code> 与 <code>third_party/liquid-glass/LICENSE</code>。
          </p>
        </>
      ) : null}

      <h2 className="docs-h2">谁在用</h2>
      <p className="docs-muted">{comp.replaces?.length ? `已登记替换 ${comp.replaces.length} 处旧实现；mtc 尚未切换（Phase 3）。` : "尚未登记使用方。"}</p>
    </>
  );
}
