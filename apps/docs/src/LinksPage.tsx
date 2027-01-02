import * as React from "react";
import { LINK_COUNT, LINK_GROUPS } from "./links-data";

// `#/links` 友链页：数据唯一来源 links-data.ts（scripts/check-links.mjs 直接 import 同一文件查活链）。

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export default function LinksPage() {
  return (
    <>
      <h1 className="docs-h1">友链 · Links</h1>
      <p className="docs-sub">
        方便找参考用的外链集合：<strong>{LINK_GROUPS.length}</strong> 组共 <strong>{LINK_COUNT}</strong> 条，每条有名称、链接、一句话说明与分组。
        所有链接由 <code>scripts/check-links.mjs</code> 逐条探活（先 HEAD，失败或 4xx 再 GET 兜底）；断链请改{" "}
        <code>apps/docs/src/links-data.ts</code> 后重跑 <code>pnpm check:links</code>。
      </p>
      <div id="links-groups" data-groups={LINK_GROUPS.length} data-links={LINK_COUNT}>
        {LINK_GROUPS.map((g) => (
          <section key={g.id} id={`links-${g.id}`} className="links-group" data-link-group={g.id} data-count={g.items.length}>
            <h2 className="docs-h2">
              {g.zh} <span className="links-group__en">{g.en}</span> <span className="links-group__n">{g.items.length} 条</span>
            </h2>
            <p className="docs-muted">{g.desc}</p>
            <div className="links-grid">
              {g.items.map((it) => (
                <a key={it.url} className="links-card" data-link-item={it.name} href={it.url} target="_blank" rel="noopener noreferrer">
                  <span className="links-card__name">{it.name}</span>
                  {it.license ? <span className="links-card__lic">{it.license}</span> : null}
                  <span className="links-card__note">{it.note}</span>
                  <span className="links-card__host">{hostOf(it.url)}</span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="docs-muted links-foot">
        署名：本页只做链接聚合，各站内容与许可归各自作者；开源动效库的 license 标在条目上，闭源/受版权保护的效果在 <code>#/motion</code> 动效库里只照观感自写、不复制源码与素材。
      </p>
    </>
  );
}
