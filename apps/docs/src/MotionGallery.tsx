import * as React from "react";
import { Badge, GlassActionButton, GlassSlideToConfirm } from "@ui-hub/ui";

// 动效库（`#/motion` 页）：12 条可看、可抄、有出处的动效。
// 规则：
//  - 时长/曲线只用 `--uh-motion-duration-*` / `--uh-motion-ease-*`，倍数走 calc()，不写毫秒字面量；
//  - 每条动效的 CSS 只在 `@media (prefers-reduced-motion: no-preference)` 里定义，reduce 时默认态即终态（全程不动）；
//  - 每条 CSS 以 `.mg-<id>` 独立命名空间，直接 `<style>` 注入，页面看到的就是实际运行的代码。
//  - 闭源/受版权保护的效果按观感自己重写，不复制源码/图片/视频；source 只写灵感来源 + 许可。

type Group = "glass" | "oss" | "douyin";

type Entry = {
  id: string;
  zh: string;
  group: Group;
  source: string;
  sourceUrl?: string;
  license: string;
  useWhen: string;
  avoid: string;
  reduced: string;
  css: string;
  jsx: string;
  render: (replayKey: number) => React.ReactNode;
};

const GROUP_LABEL: Record<Group, string> = { glass: "玻璃行为", oss: "开源同款·自写", douyin: "抖音笔记" };

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/* ───────────────────────── 1 · press-swell ───────────────────────── */
const PRESS_CSS = `.mg-press { display: inline-flex; }
@media (prefers-reduced-motion: no-preference) {
  .mg-press button {
    transition: transform var(--uh-motion-duration-fast) var(--uh-motion-ease-spring);
  }
}
.mg-press button:active { transform: scale(0.93); }
@media (prefers-reduced-motion: reduce) {
  .mg-press button:active { transform: none; }
}`;

function PressSwellDemo() {
  return (
    <div className="mg-press">
      <GlassActionButton label="按住我" tone="brand" size="md" />
    </div>
  );
}

/* ───────────────────────── 2 · lens-travel ───────────────────────── */
const LENS_CSS = `.mg-lens {
  position: relative; display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr;
  padding: 4px; border-radius: var(--uh-radius-pill);
  background: var(--uh-bg-subtle); border: var(--uh-border-width) solid var(--uh-border-subtle);
}
.mg-lens__tab {
  position: relative; z-index: 1; min-width: 76px; padding: 6px 12px; border: 0; background: none;
  color: var(--uh-fg-muted); font: inherit; font-size: var(--uh-text-sm);
  border-radius: var(--uh-radius-pill); cursor: pointer;
}
.mg-lens__tab[data-on="true"] { color: var(--uh-fg); font-weight: var(--uh-weight-medium); }
.mg-lens__lens {
  position: absolute; top: 4px; bottom: 4px; left: 4px;
  width: calc((100% - 8px) / 3); border-radius: var(--uh-radius-pill);
  background: var(--uh-bg-elevated, var(--uh-bg-surface)); box-shadow: var(--uh-shadow-card);
  transform: translateX(calc(var(--mg-lens-i, 0) * 100%));
}
@media (prefers-reduced-motion: no-preference) {
  .mg-lens__lens { transition: transform var(--uh-motion-duration-base) var(--uh-motion-ease-spring); }
}`;

function LensTravelDemo() {
  const tabs = ["概览", "明细", "设置"];
  const [i, setI] = React.useState(0);
  return (
    <div className="mg-lens" role="tablist" aria-label="透镜标签" style={{ "--mg-lens-i": i } as React.CSSProperties}>
      <span className="mg-lens__lens" aria-hidden="true" />
      {tabs.map((t, idx) => (
        <button key={t} type="button" role="tab" aria-selected={idx === i} data-on={idx === i} className="mg-lens__tab" onClick={() => setI(idx)}>
          {t}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── 3 · slide-to-confirm ───────────────────────── */
const SLIDE_CSS = `/* 直接用 @ui-hub/ui 的 GlassSlideToConfirm；弹簧跟随与 reduced-motion 兜底由组件 CSS 负责
   （packages/ui/src/ui-glass.css:688 @media (prefers-reduced-motion: reduce)）。 */
.mg-slide { display: flex; justify-content: center; width: 100%; }`;

function SlideConfirmDemo() {
  return (
    <div className="mg-slide">
      <GlassSlideToConfirm label="向右滑动确认" confirmedLabel="已确认" resetAfterMs={1600} ariaLabel="滑动确认示例" />
    </div>
  );
}

/* ───────────────────────── 4 · unfold-popover ───────────────────────── */
const UNFOLD_CSS = `.mg-unfold { position: relative; min-height: 124px; padding-bottom: 58px; }
.mg-unfold__anchor { position: relative; display: inline-block; }
.mg-unfold__panel {
  position: absolute; left: 0; top: calc(100% + 8px); min-width: 188px;
  display: flex; flex-direction: column; gap: 2px; padding: 10px 12px;
  border-radius: var(--uh-radius-card); border: var(--uh-border-width) solid var(--uh-border);
  background: var(--uh-bg-elevated, var(--uh-bg-surface)); box-shadow: var(--uh-shadow-card);
  transform-origin: top left;
}
.mg-unfold__panel[data-open="false"] { opacity: 0; transform: translateY(-4px) scale(0.96); pointer-events: none; }
@media (prefers-reduced-motion: no-preference) {
  .mg-unfold__panel {
    transition: opacity var(--uh-motion-duration-base) var(--uh-motion-ease-out),
                transform var(--uh-motion-duration-base) var(--uh-motion-ease-out);
  }
  .mg-unfold__panel[data-open="false"] { transition-duration: var(--uh-motion-duration-fast); }
}`;

function UnfoldPopoverDemo() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="mg-unfold">
      <div className="mg-unfold__anchor">
        <GlassActionButton label={open ? "收起浮层" : "展开浮层"} size="sm" aria-expanded={open} onClick={() => setOpen((v) => !v)} />
        <div className="mg-unfold__panel" data-open={open}>
          <strong>展开的浮层</strong>
          <span className="docs-muted">scale + 位移 + 透明度，收起更快。</span>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 5 · sweep-page ───────────────────────── */
const SWEEP_CSS = `.mg-sweep { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.mg-sweep__stage {
  position: relative; width: 230px; height: 104px; overflow: hidden;
  border-radius: var(--uh-radius-card); border: var(--uh-border-width) solid var(--uh-border);
  background: var(--uh-bg-surface);
}
.mg-sweep__page {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 4px; background: var(--uh-bg-surface); font-weight: var(--uh-weight-semibold);
}
.mg-sweep__page--next { background: var(--uh-bg-elevated, var(--uh-bg-surface)); }
.mg-sweep__page small { font-weight: var(--uh-weight-normal); font-size: var(--uh-text-xs); color: var(--uh-fg-muted); }
.mg-sweep__band {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(100deg, transparent 0%, var(--uh-brand) 45%, var(--uh-brand) 55%, transparent 100%);
  opacity: 0.85;
}
@media (prefers-reduced-motion: no-preference) {
  .mg-sweep__page[data-leaving="true"] { animation: mg-sweep-out var(--uh-motion-duration-xslow) var(--uh-motion-ease-in-out) both; }
  .mg-sweep__page--next { animation: mg-sweep-in var(--uh-motion-duration-xslow) var(--uh-motion-ease-in-out) both; }
  .mg-sweep__band { animation: mg-sweep-band var(--uh-motion-duration-xslow) var(--uh-motion-ease-in-out) both; }
}
@keyframes mg-sweep-out { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes mg-sweep-in { 0%, 49% { opacity: 0; } 50%, 100% { opacity: 1; } }
@keyframes mg-sweep-band { from { transform: translateX(-100%); } to { transform: translateX(100%); } }`;

function SweepPageDemo() {
  const reduced = useReducedMotion();
  const [page, setPage] = React.useState(1);
  const [next, setNext] = React.useState<number | null>(null);
  const go = () => {
    const n = page === 1 ? 2 : 1;
    if (reduced) {
      setPage(n);
      return;
    }
    setNext(n);
  };
  const end = () => {
    if (next !== null) {
      setPage(next);
      setNext(null);
    }
  };
  const copy = (p: number) =>
    p === 1 ? (
      <>
        第 1 页<small>波带扫过 → 翻到下一页</small>
      </>
    ) : (
      <>
        第 2 页<small>再扫一次翻回去</small>
      </>
    );
  return (
    <div className="mg-sweep">
      <div className="mg-sweep__stage">
        <div className="mg-sweep__page" data-leaving={next !== null}>
          {copy(page)}
        </div>
        {next !== null ? (
          <>
            <div className="mg-sweep__page mg-sweep__page--next" onAnimationEnd={end}>
              {copy(next)}
            </div>
            <span className="mg-sweep__band" aria-hidden="true" />
          </>
        ) : null}
      </div>
      <GlassActionButton label={next !== null ? "翻页中…" : "翻页"} size="sm" tone="brand" disabled={next !== null} onClick={go} />
    </div>
  );
}

/* ───────────────────────── 6 · magnetic-button ───────────────────────── */
const MAGNET_CSS = `.mg-magnet { display: grid; place-items: center; padding: 16px 32px; }
.mg-magnet__btn {
  padding: 8px 18px; border-radius: var(--uh-radius-pill);
  border: var(--uh-border-width) solid var(--uh-border);
  background: var(--uh-bg-elevated, var(--uh-bg-surface)); color: var(--uh-fg);
  font: inherit; font-size: var(--uh-text-sm); cursor: pointer; will-change: transform;
}
@media (prefers-reduced-motion: no-preference) {
  .mg-magnet__btn { transition: transform var(--uh-motion-duration-fast) var(--uh-motion-ease-spring); }
}`;

function MagneticDemo() {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLButtonElement>(null);
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (reduced || !el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <div className="mg-magnet" onMouseMove={onMove} onMouseLeave={onLeave}>
      <button ref={ref} type="button" className="mg-magnet__btn">
        靠近我
      </button>
    </div>
  );
}

/* ───────────────────────── 7 · beam-border ───────────────────────── */
const BEAM_CSS = `@property --mg-beam-angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.mg-beam {
  padding: 1px; border-radius: 14px;
  background: conic-gradient(from var(--mg-beam-angle), transparent 0deg, transparent 200deg, var(--uh-brand) 290deg, transparent 345deg);
}
.mg-beam__inner {
  display: flex; flex-direction: column; gap: 2px; padding: 12px 16px;
  border-radius: 13px; background: var(--uh-bg-surface);
}
@media (prefers-reduced-motion: no-preference) {
  .mg-beam { animation: mg-beam-spin calc(var(--uh-motion-duration-xslow) * 5) linear infinite; }
}
@keyframes mg-beam-spin { to { --mg-beam-angle: 360deg; } }`;

function BeamBorderDemo() {
  return (
    <div className="mg-beam">
      <div className="mg-beam__inner">
        <strong>光束边框</strong>
        <span className="docs-muted">conic-gradient 绕边旋转（静态见左上角）</span>
      </div>
    </div>
  );
}

/* ───────────────────────── 8 · scroll-reveal ───────────────────────── */
const REVEAL_CSS = `.mg-reveal {
  width: 100%; height: 136px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;
  padding: 4px; border-radius: var(--uh-radius-card); border: var(--uh-border-width) solid var(--uh-border-subtle);
}
.mg-reveal__item {
  flex: none; min-height: 56px; display: flex; align-items: center; padding: 0 12px;
  border-radius: var(--uh-radius-control); background: var(--uh-bg-subtle);
  font-size: var(--uh-text-sm); opacity: 1; transform: none;
}
.mg-reveal[data-ready="true"] .mg-reveal__item { opacity: 0; transform: translateY(10px); }
.mg-reveal[data-ready="true"] .mg-reveal__item[data-shown="true"] { opacity: 1; transform: none; }
@media (prefers-reduced-motion: no-preference) {
  .mg-reveal__item {
    transition: opacity var(--uh-motion-duration-slow) var(--uh-motion-ease-out),
                transform var(--uh-motion-duration-slow) var(--uh-motion-ease-out);
    transition-delay: calc(var(--uh-motion-duration-fast) * 0.25 * var(--i, 0));
  }
}`;

function ScrollRevealDemo() {
  const reduced = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (reduced) {
      delete box.dataset.ready;
      return;
    }
    box.dataset.ready = "true";
    const items = Array.from(box.querySelectorAll<HTMLElement>(".mg-reveal__item"));
    const io = new IntersectionObserver(
      (ents) => {
        for (const e of ents) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.shown = "true";
            io.unobserve(e.target);
          }
        }
      },
      { root: box, threshold: 0.2 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reduced]);
  return (
    <div className="mg-reveal" ref={boxRef}>
      {["卡片一", "卡片二", "卡片三", "卡片四"].map((t, i) => (
        <div key={t} className="mg-reveal__item" style={{ "--i": i } as React.CSSProperties}>
          {t}
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── 9 · number-roll ───────────────────────── */
const ROLL_CSS = `.mg-roll { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.mg-roll__num { display: inline-flex; gap: 2px; font-family: var(--uh-font-mono); font-size: 28px; line-height: 1; }
.mg-roll__col { height: 1em; overflow: hidden; }
.mg-roll__strip { display: flex; flex-direction: column; transform: translateY(calc(var(--mg-roll-d, 0) * -1em)); }
.mg-roll__strip span { display: block; height: 1em; line-height: 1; }
@media (prefers-reduced-motion: no-preference) {
  .mg-roll__strip { transition: transform var(--uh-motion-duration-slow) var(--uh-motion-ease-out); }
}`;

function NumberRollDemo() {
  const [value, setValue] = React.useState(1286);
  const digits = String(value).padStart(4, "0").split("");
  return (
    <div className="mg-roll">
      <div className="mg-roll__num" role="status" aria-label={`数值 ${value}`}>
        {digits.map((d, i) => (
          <span className="mg-roll__col" key={i} aria-hidden="true">
            <span className="mg-roll__strip" style={{ "--mg-roll-d": Number(d) } as React.CSSProperties}>
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
      </div>
      <GlassActionButton label="换个数值" size="sm" onClick={() => setValue((v) => (v * 7 + 113) % 10000)} />
    </div>
  );
}

/* ───────────────────────── 10 · type-split ───────────────────────── */
const SPLIT_CSS = `.mg-split { display: flex; flex-wrap: wrap; margin: 0; font-size: var(--uh-text-lg); font-weight: var(--uh-weight-semibold); }
.mg-split__ch { display: inline-block; opacity: 1; transform: none; }
@media (prefers-reduced-motion: no-preference) {
  .mg-split__ch {
    animation: mg-split-in var(--uh-motion-duration-slow) var(--uh-motion-ease-out) both;
    animation-delay: calc(var(--uh-motion-duration-fast) * 0.2 * var(--i, 0));
  }
}
@keyframes mg-split-in { from { opacity: 0; transform: translateY(0.45em); } to { opacity: 1; transform: none; } }`;

function SplitTextDemo({ replayKey }: { replayKey: number }) {
  const text = "动效是 token 不是手感";
  return (
    <p className="mg-split" key={replayKey} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="mg-split__ch" style={{ "--i": i } as React.CSSProperties} aria-hidden="true">
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </p>
  );
}

/* ───────────────────────── 11 · num-tag-card ───────────────────────── */
const TAGCARD_CSS = `.mg-tagcards { display: grid; gap: 8px; width: 100%; }
.mg-tagcard {
  display: flex; align-items: center; gap: 10px; padding: 8px 12px;
  border-radius: var(--uh-radius-card); border: var(--uh-border-width) solid var(--uh-border-subtle);
  background: var(--uh-bg-surface);
}
.mg-tagcard__no {
  font-family: var(--uh-font-mono); font-size: var(--uh-text-xs); padding: 2px 6px; border-radius: 6px;
  background: var(--uh-brand-soft); color: var(--uh-brand);
}
@media (prefers-reduced-motion: no-preference) {
  .mg-tagcard {
    animation: mg-tagcard-in var(--uh-motion-duration-slow) var(--uh-motion-ease-spring) both;
    animation-delay: calc(var(--uh-motion-duration-fast) * 0.35 * var(--i, 0));
  }
}
@keyframes mg-tagcard-in { from { opacity: 0; transform: translateY(10px) scale(0.96); } to { opacity: 1; transform: none; } }`;

function NumTagCardDemo({ replayKey }: { replayKey: number }) {
  const rows: Array<[string, string]> = [
    ["01", "编号标签卡"],
    ["02", "错峰入场"],
    ["03", "一键重播"],
  ];
  return (
    <div className="mg-tagcards" key={replayKey}>
      {rows.map(([n, t], i) => (
        <div className="mg-tagcard" key={n} style={{ "--i": i } as React.CSSProperties}>
          <span className="mg-tagcard__no">{n}</span>
          <span className="mg-tagcard__t">{t}</span>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── 12 · chapter-progress ───────────────────────── */
const CHAPTER_CSS = `.mg-chapter { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.mg-chapter__bar { height: 6px; border-radius: var(--uh-radius-pill); background: var(--uh-bg-subtle); overflow: hidden; }
.mg-chapter__fill { display: block; height: 100%; width: calc(var(--mg-chapter-p, 0) * 100%); border-radius: inherit; background: var(--uh-brand); }
@media (prefers-reduced-motion: no-preference) {
  .mg-chapter__fill { transition: width var(--uh-motion-duration-slow) var(--uh-motion-ease-out); }
}
.mg-chapter__ticks { display: grid; grid-auto-flow: column; gap: 6px; }
.mg-chapter__ticks span { height: 4px; border-radius: 2px; background: var(--uh-bg-subtle); }
.mg-chapter__ticks span[data-on="true"] { background: var(--uh-brand); }
.mg-chapter__row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }`;

function ChapterProgressDemo() {
  const total = 4;
  const [cur, setCur] = React.useState(1);
  return (
    <div className="mg-chapter">
      <div className="mg-chapter__bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={cur} aria-label="章节进度">
        <span className="mg-chapter__fill" style={{ "--mg-chapter-p": cur / total } as React.CSSProperties} />
      </div>
      <div className="mg-chapter__ticks" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} data-on={i < cur} />
        ))}
      </div>
      <div className="mg-chapter__row">
        <span className="docs-muted">
          第 {cur} / {total} 节
        </span>
        <GlassActionButton label={cur >= total ? "回到第一节" : "下一节"} size="sm" onClick={() => setCur((c) => (c >= total ? 1 : c + 1))} />
      </div>
    </div>
  );
}

/* ───────────────────────── 条目表 ───────────────────────── */
export const MOTION_ENTRIES: Entry[] = [
  {
    id: "press-swell",
    zh: "按压回弹",
    group: "glass",
    source: "ui-hub 12-liquid-glass.md（玻璃行为层，本仓设计）",
    sourceUrl: "https://github.com/victory878/ui-hub/blob/master/docs/design/12-liquid-glass.md",
    license: "MIT（本仓）",
    useWhen: "可点按控件（按钮、图标按钮）的按下反馈，按下缩小 0.93、松手按 spring 曲线回弹。",
    avoid: "整块卡片或大面板缩放（会晃）、纯文字链接（无压力感）。",
    reduced: "scale 与过渡全部关闭：只留原有颜色/描边态，按下不缩放。",
    css: PRESS_CSS,
    jsx: `<div className="mg-press">
  <GlassActionButton label="按住我" tone="brand" size="md" />
</div>`,
    render: () => <PressSwellDemo />,
  },
  {
    id: "lens-travel",
    zh: "透镜滑块标签",
    group: "glass",
    source: "ui-hub GlassTabBar 行为（玻璃行为层，本仓设计）",
    sourceUrl: "https://github.com/victory878/ui-hub/blob/master/docs/design/12-liquid-glass.md",
    license: "MIT（本仓）",
    useWhen: "2–5 个并列标签的切换，指示块用 spring 曲线滑到新位置（translateX，不触发布局）。",
    avoid: "标签宽度不等时（指示块按等分计算，会错位）、超过 5 项（滚不动）。",
    reduced: "指示块直接到位，无滑动过渡。",
    css: LENS_CSS,
    jsx: `const tabs = ["概览", "明细", "设置"];
const [i, setI] = React.useState(0);
<div className="mg-lens" role="tablist" style={{ "--mg-lens-i": i }}>
  <span className="mg-lens__lens" aria-hidden="true" />
  {tabs.map((t, idx) => (
    <button key={t} role="tab" aria-selected={idx === i} data-on={idx === i}
      className="mg-lens__tab" onClick={() => setI(idx)}>{t}</button>
  ))}
</div>`,
    render: () => <LensTravelDemo />,
  },
  {
    id: "slide-to-confirm",
    zh: "滑动确认",
    group: "glass",
    source: "@ui-hub/ui · GlassSlideToConfirm（12-liquid-glass.md §12）",
    sourceUrl: "https://github.com/victory878/ui-hub/blob/master/packages/ui/src/components/GlassSlideToConfirm.tsx",
    license: "MIT（本仓）",
    useWhen: "不可逆或高代价操作的二次确认（删除、发布、支付），滑块跟随 + 到位确认态。",
    avoid: "普通表单提交、布尔开关；一次页面放多个（每项都占满注意力）。",
    reduced: "滑块不做弹簧过渡、不跟随拖动惯性，直接到位（见 ui-glass.css 的 reduce 规则）。",
    css: SLIDE_CSS,
    jsx: `<GlassSlideToConfirm
  label="向右滑动确认"
  confirmedLabel="已确认"
  resetAfterMs={1600}
  ariaLabel="滑动确认示例"
/>`,
    render: () => <SlideConfirmDemo />,
  },
  {
    id: "unfold-popover",
    zh: "展开浮层",
    group: "glass",
    source: "ui-hub 12-liquid-glass.md（玻璃行为层，本仓设计）",
    sourceUrl: "https://github.com/victory878/ui-hub/blob/master/docs/design/12-liquid-glass.md",
    license: "MIT（本仓）",
    useWhen: "锚点旁的小面板（菜单、筛选、说明），以锚点左上角为 origin 展开；收起用更快的时长。",
    avoid: "大段表单或全屏内容（用 Dialog）；需要拖拽定位的浮层。",
    reduced: "无位移与缩放，只有显示/隐藏（opacity 也不做过渡）。",
    css: UNFOLD_CSS,
    jsx: `const [open, setOpen] = React.useState(true);
<div className="mg-unfold">
  <div className="mg-unfold__anchor">
    <GlassActionButton label={open ? "收起浮层" : "展开浮层"} size="sm"
      aria-expanded={open} onClick={() => setOpen((v) => !v)} />
    <div className="mg-unfold__panel" data-open={open}>
      <strong>展开的浮层</strong>
      <span className="docs-muted">scale + 位移 + 透明度</span>
    </div>
  </div>
</div>`,
    render: () => <UnfoldPopoverDemo />,
  },
  {
    id: "sweep-page",
    zh: "整页波带翻页",
    group: "glass",
    source: "View Transitions 思路 + ui-hub 12-liquid-glass.md（整页过渡）",
    sourceUrl: "https://developer.chrome.com/docs/web-platform/view-transitions/",
    license: "本仓自写实现（MIT）；思路参照 Chrome View Transitions 文档",
    useWhen: "同一路由内的分页/分步切换，需要一条波带把前后两页分开（about/登录/引导）。",
    avoid: "高频切换（每次 420ms 会拖慢操作）、需要保留滚动位置的列表页。",
    reduced: "不播波带、不叠页，点击直接切页。",
    css: SWEEP_CSS,
    jsx: `const reduced = useReducedMotion();
const [page, setPage] = React.useState(1);
const [next, setNext] = React.useState(null);

const go = () => (reduced ? setPage(page === 1 ? 2 : 1) : setNext(page === 1 ? 2 : 1));
const end = () => { setPage(next); setNext(null); };

<div className="mg-sweep__stage">
  <div className="mg-sweep__page" data-leaving={next !== null}>{copy(page)}</div>
  {next !== null && (
    <>
      <div className="mg-sweep__page mg-sweep__page--next" onAnimationEnd={end}>{copy(next)}</div>
      <span className="mg-sweep__band" aria-hidden="true" />
    </>
  )}
</div>`,
    render: () => <SweepPageDemo />,
  },
  {
    id: "magnetic-button",
    zh: "磁吸按钮",
    group: "oss",
    source: "常见磁吸微交互（参考 Aceternity UI / Hover.dev 的效果）",
    sourceUrl: "https://www.hover.dev/",
    license: "本仓自写实现（未复制源码）；参考站许可各自归属",
    useWhen: "首屏/空态的单个主按钮，鼠标靠近时轻微偏移（≤10px），离开回弹。",
    avoid: "表单内按钮、密集工具栏（抖动干扰点击）、触屏端（无 hover）。",
    reduced: "不挂位移：监听里直接 return，按钮固定在原位。",
    css: MAGNET_CSS,
    jsx: `const reduced = useReducedMotion();
const ref = React.useRef(null);
const onMove = (e) => {
  if (reduced || !ref.current) return;
  const r = ref.current.getBoundingClientRect();
  el.style.transform = \`translate(\${((e.clientX - (r.left + r.width / 2)) * 0.22).toFixed(1)}px, ...)\`;
};
const onLeave = () => { ref.current.style.transform = ""; };`,
    render: () => <MagneticDemo />,
  },
  {
    id: "beam-border",
    zh: "光束渐变边框",
    group: "oss",
    source: "Magic UI · Border Beam 的效果（MIT）",
    sourceUrl: "https://magicui.design/",
    license: "本仓自写实现（MIT）；效果参照 Magic UI Border Beam（MIT）",
    useWhen: "一张少数卡片需要「活着」的引导（新功能、推荐方案、AI 生成结果）。",
    avoid: "列表全部加（视觉噪音）、数据密集表格单元格（抢读数）。",
    reduced: "不转：conic-gradient 停在初始角度，静态高光角可见。",
    css: BEAM_CSS,
    jsx: `<div className="mg-beam">
  <div className="mg-beam__inner">
    <strong>光束边框</strong>
    <span className="docs-muted">conic-gradient 绕边旋转</span>
  </div>
</div>`,
    render: () => <BeamBorderDemo />,
  },
  {
    id: "scroll-reveal",
    zh: "滚动显现",
    group: "oss",
    source: "AOS / Motion 常见的滚动进入效果",
    sourceUrl: "https://motion.dev/",
    license: "本仓自写实现（IntersectionObserver，未复制源码）",
    useWhen: "长页目录卡、落地页区块：进入视口时淡入 + 上移 10px，按索引错峰。",
    avoid: "首屏可见内容（延迟出现会闪）、需要精确对齐的表格/表单。",
    reduced: "不设观察器：卡片始终可见（opacity 1 / 无位移）。",
    css: REVEAL_CSS,
    jsx: `const box = boxRef.current;
if (!reduced) {
  box.dataset.ready = "true";
  const io = new IntersectionObserver((ents) => {
    for (const e of ents) if (e.isIntersecting) { e.target.dataset.shown = "true"; io.unobserve(e.target); }
  }, { root: box, threshold: 0.2 });
  box.querySelectorAll(".mg-reveal__item").forEach((el) => io.observe(el));
}`,
    render: () => <ScrollRevealDemo />,
  },
  {
    id: "number-roll",
    zh: "数字滚动",
    group: "oss",
    source: "Number Flow 的效果（MIT）",
    sourceUrl: "https://number-flow.barvian.me/",
    license: "本仓自写实现（MIT）；效果参照 Number Flow（MIT）",
    useWhen: "统计卡数字刷新、计数器、价格变化：每位数字各自纵向滚动到位。",
    avoid: "超过 6 位或带小数货币（需要更细的分组/小数对齐）、每秒刷新多次。",
    reduced: "数字直接跳到新值：strip 无过渡，只是 translateY 换位。",
    css: ROLL_CSS,
    jsx: `const [value, setValue] = React.useState(1286);
const digits = String(value).padStart(4, "0").split("");
<div className="mg-roll__num" role="status" aria-label={\`数值 \${value}\`}>
  {digits.map((d, i) => (
    <span className="mg-roll__col" key={i} aria-hidden="true">
      <span className="mg-roll__strip" style={{ "--mg-roll-d": Number(d) }}>
        {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
      </span>
    </span>
  ))}
</div>`,
    render: () => <NumberRollDemo />,
  },
  {
    id: "type-split",
    zh: "文字逐字入场",
    group: "oss",
    source: "SplitType / TypeIt 一类的文字拆分入场效果",
    sourceUrl: "https://motion.dev/",
    license: "本仓自写实现（未复制源码）",
    useWhen: "标题或一句主张的首次出现：逐字上浮 + 淡入，每字错峰一小格。",
    avoid: "正文段落（影响阅读）、需要频繁重绘的区域、超过 24 字（总时长太长）。",
    reduced: "字直接全部可见：无 keyframes、无延迟（默认态即终态）。",
    css: SPLIT_CSS,
    jsx: `const text = "动效是 token 不是手感";
<p className="mg-split" key={replayKey} aria-label={text}>
  {Array.from(text).map((ch, i) => (
    <span key={i} className="mg-split__ch" style={{ "--i": i }} aria-hidden="true">
      {ch === " " ? "\\u00A0" : ch}
    </span>
  ))}
</p>`,
    render: (k) => <SplitTextDemo replayKey={k} />,
  },
  {
    id: "num-tag-card",
    zh: "编号标签卡入场",
    group: "douyin",
    source: "抖音视觉笔记：编号标签 + 卡片错峰入场（REQ-20261229-06 笔记归纳）",
    sourceUrl: "https://www.douyin.com/",
    license: "本仓自写实现；抖音视频只作观感参考，未取用素材",
    useWhen: "功能列表、步骤说明、榜单：编号标签 + 卡片按顺序 pop 入场。",
    avoid: "超过 6 张卡（总时长太长）、高频刷新区域（每次都重播很吵）。",
    reduced: "卡片直接呈现终态：无缩放、无位移、无错峰延迟。",
    css: TAGCARD_CSS,
    jsx: `const rows = [["01", "编号标签卡"], ["02", "错峰入场"], ["03", "一键重播"]];
<div className="mg-tagcards" key={replayKey}>
  {rows.map(([n, t], i) => (
    <div className="mg-tagcard" key={n} style={{ "--i": i }}>
      <span className="mg-tagcard__no">{n}</span>
      <span className="mg-tagcard__t">{t}</span>
    </div>
  ))}
</div>`,
    render: (k) => <NumTagCardDemo replayKey={k} />,
  },
  {
    id: "chapter-progress",
    zh: "章节进度条",
    group: "douyin",
    source: "抖音课程/合集类视频的章节进度条（REQ-20261229-06 笔记归纳）",
    sourceUrl: "https://www.douyin.com/",
    license: "本仓自写实现；抖音视频只作观感参考，未取用素材",
    useWhen: "讲义分节、引导步骤、视频章节：填充条 + 分段刻度一起前进。",
    avoid: "不确定总步数的任务（分不清终点）、单向长流程（应配返回）。",
    reduced: "填充宽度与刻度状态直接到位，无宽度过渡。",
    css: CHAPTER_CSS,
    jsx: `const total = 4;
const [cur, setCur] = React.useState(1);
<div className="mg-chapter">
  <div className="mg-chapter__bar" role="progressbar" aria-valuemin={0}
    aria-valuemax={total} aria-valuenow={cur} aria-label="章节进度">
    <span className="mg-chapter__fill" style={{ "--mg-chapter-p": cur / total }} />
  </div>
  <div className="mg-chapter__ticks" aria-hidden="true">
    {Array.from({ length: total }, (_, i) => <span key={i} data-on={i < cur} />)}
  </div>
</div>`,
    render: () => <ChapterProgressDemo />,
  },
];

function MotionCard({ entry }: { entry: Entry }) {
  const [k, setK] = React.useState(0);
  return (
    <article className="motion-card" id={`motion-${entry.id}`} data-motion-id={entry.id}>
      <style>{entry.css}</style>
      <header className="motion-card__head">
        <code className="motion-card__id">{entry.id}</code>
        <span className="motion-card__zh">{entry.zh}</span>
        <Badge tone={entry.group === "glass" ? "brand" : entry.group === "oss" ? "info" : "neutral"}>{GROUP_LABEL[entry.group]}</Badge>
        <span className="motion-card__spacer" />
        <button type="button" className="motion-card__replay" onClick={() => setK((x) => x + 1)}>
          重播
        </button>
      </header>
      <div className="motion-card__stage" data-motion-stage={entry.id}>
        {entry.render(k)}
      </div>
      <dl className="motion-card__meta">
        <dt>何时用</dt>
        <dd>{entry.useWhen}</dd>
        <dt>别用</dt>
        <dd>{entry.avoid}</dd>
        <dt>reduced-motion</dt>
        <dd>{entry.reduced}</dd>
        <dt>来源 · 许可</dt>
        <dd>
          {entry.sourceUrl ? (
            <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer">
              {entry.source}
            </a>
          ) : (
            entry.source
          )}
          <span className="docs-muted"> · {entry.license}</span>
        </dd>
      </dl>
      <details className="motion-card__src">
        <summary>看源码</summary>
        <pre className="docs-pre">{entry.css}</pre>
        <pre className="docs-pre">{entry.jsx}</pre>
      </details>
    </article>
  );
}

export default function MotionGallery() {
  const counts = { glass: 0, oss: 0, douyin: 0 } as Record<Group, number>;
  for (const e of MOTION_ENTRIES) counts[e.group]++;
  return (
    <>
      <p className="docs-sub">
        动效库：<strong>{MOTION_ENTRIES.length}</strong> 条（玻璃行为 {counts.glass} · 开源同款自写 {counts.oss} · 抖音笔记 {counts.douyin}）。
        每条带实时预览、可复制的 CSS/JSX 与来源许可；时长与曲线只用 <code>--uh-motion-duration-*</code> / <code>--uh-motion-ease-*</code>，
        <code>prefers-reduced-motion: reduce</code> 下全部停在终态、不动。
      </p>
      <div className="motion-grid" id="motion-gallery">
        {MOTION_ENTRIES.map((e) => (
          <MotionCard key={e.id} entry={e} />
        ))}
      </div>
    </>
  );
}
