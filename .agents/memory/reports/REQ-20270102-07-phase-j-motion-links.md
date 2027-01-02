# 需求确认卡 · REQ-20270102-07 v2（CONFIRMED）

> 需求确认席 → nb master
> 状态：**CONFIRMED**（nb master 2027-01-02 22:35：按推荐 + 「对于闭源保护的，我们可以自己针对性修改，不一定非得不做」）
> 版本：v2（v1 DRAFT → v2 CONFIRMED，改动：闭源动效由「只写灵感来源」改为「可按效果自写实现」，不复制源码）
> 承接：Phase I 完成（master `2b6e508`，gh-pages `6435c7c`）

## 0 · nb master 原话

- m01171：「抖音上的动效都偷过来呀，还有各种项目以及各种网站上的，同时你也可以挂个友链过来，是不是到时候我可以方便查找」
- m01179：「按推荐即可，对于闭源保护的，我们可以自己针对性修改，对不对？不一定非得不做。」

## 1 · 目标一句话

在 ui-hub 开两个板块：**动效库**（`#/motion`，可看动、可抄源码的 demo 网格）+ **友链页**（`#/links`，来源站点分组便于以后查找）。

## 2 · 拍板结论（三项歧义）

| # | 问题 | 结论 |
|---|---|---|
| 1 | 抖音动效从哪来 | **A**：先按已有 60 条笔记/关键帧归纳的动效类型做；nb master 给源再加 |
| 2 | 友链放哪 | **A**：独立页 `#/links` |
| 3 | 首批体量 | **A**：先 8–12 个，验收后再扩 |
| 4 | 闭源/受版权保护动效 | **可做**：按观察到的效果**自己重写实现**（针对性修改），**不直接复制源码/图片/视频资源**；来源写「灵感来源 + 链接」，MIT/开源注 license |

## 3 · 范围

**做**
- `apps/docs` 新路由 `#/motion`：动效 demo 网格，每条：id、live 预览、源码查看、来源/许可、何时用·别用、reduced-motion 表现。
- `apps/docs` 新路由 `#/links`：友链分组卡片（抖音 UI/UX 关注分组作者、开源动效库、设计灵感站、速查工具），每条：名称 / 链接 / 一句话 / 分组。
- 首批 8–12 个动效：glass 行为层（spring / lens travel / slide-to-confirm / press swell / unfold / sweep page 等选入）+ 开源动效库同款（自己写）+ 抖音笔记里能识别的视觉/交互类型。
- 动效时长/曲线全部走既有 `--uh-motion-duration-*` / `--uh-motion-ease-*` token；`prefers-reduced-motion` 必降级。
- 友链底稿：`docs/design/10-style-references.md` §5 + 抖音关注分组 21 人；逐条 HEAD 查活链，死链不挂。

**不做**
- 不抓抖音视频原片（无 cookies，yt-dlp 失败）；不破解。
- 不复制闭源代码/资源文件；不把外部库装进包或引 @ui-sdk / tailwind；不动 `packages/ui` 公开 API（demo 只在 docs / patterns 层）。
- 不改 mtc；不自动 deploy，除非出现代码级修复（沿用 Phase D 起的口径：代码修才 deploy，纯文档 commit+push）。

## 4 · 验收

- `#/motion` 上线 ≥8 条动效，每条能看能抄有出处；红线：`prefers-reduced-motion` 下全部不动。
- `#/links` 上线，分组 ≥4 组；所有外链 HEAD 200；死链 0。
- `pnpm check` 四项 OK（含 check-docs 新路由数）· typecheck 0 · build 过 · 本地 + 线上 check:docs 0 failed。
- 同步 `docs/design/12-liquid-glass.md` 附录（如新增）/ `PROJECT_PLAN.md` / `docs/HANDOFF.md`。

## 5 · 风险 / 回滚

- 版权：闭源只做「看完自己写」，来源透明；收到异议可单条删。
- 体量先 8–12；后续按 nb master 指源扩。
- 两页独立 commit，可 revert。
