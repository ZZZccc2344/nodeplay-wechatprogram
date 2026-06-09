# T2 - 主题重构（浅蓝白学术白板）

> Role: frontend-dev
> Status: 进行中
> 模式：可读写 D:\wechatprogram 源码
> 依据：researcher/research-scaffold/findings.md 的 checklist（步骤 0~7）

---

## 1. 目标

把所有 wxss / json / 图标从"暗黑极客风"切换为"浅蓝白学术白板"，符合 INV-1/INV-2。
**只改视觉层，不动 sandbox.js 的逻辑（Canvas 内部色在 T4/T5 范围）**。

## 2. 输入

- findings.md checklist（步骤 0~7）—— 60+ 处硬编码色值冲突表
- docs/invariants.md INV-1/INV-2/INV-3（规范色值）

## 3. 改动文件清单

| 路径 | 改动 |
|---|---|
| `pages/index/*` | 删 4 文件（步骤 0） |
| `app.json` | 6 处色值（步骤 1） |
| `app.wxss` | 注释 + 补强（步骤 2） |
| `pages/home/home.json` | 3 处色值 |
| `pages/home/home.wxss` | 17 处色值 + 删 2 处 glow |
| `pages/sandbox/sandbox.json` | 3 处色值 |
| `pages/sandbox/sandbox.wxss` | 19 处色值 + 删 2 处 glow |
| `pages/about/about.json` | 3 处色值 |
| `pages/about/about.wxss` | 14 处色值 + 删 2 处 glow |
| `pages/about/about.wxml` | 1 处措辞（"暗黑极客风" → "学术白板风"） |
| `tools/gen_icons.py` | 1 行改色 |
| `images/tab/home_active.png` | 重生成 |
| `images/tab/about_active.png` | 重生成 |

## 4. 不改的

- `app.js`（空）
- `pages/home/home.{js,wxml}`（结构合规）
- `pages/sandbox/sandbox.{js,wxml}`（逻辑 + 结构保留，Canvas 内部色 T1 改）
- `pages/about/about.js`
- `components/navigation-bar/*`（通过 props 控制）
- `images/tab/home.png` / `about.png`（已是 `#64748B`）
- `project.config.json` / `sitemap.json`

## 5. 完成条件

- [x] 删 pages/index/* 4 文件
- [x] app.json 改色
- [x] app.wxss 补注释
- [x] home.json + home.wxss 改色
- [x] sandbox.json + sandbox.wxss 改色
- [x] about.json + about.wxss 改色 + 措辞
- [x] gen_icons.py 改色 + 重生成图标
- [x] CI PASS（golden_rules + JSON + WXML）
- [x] grep 0F172A|1E293B|38BDF8 在 pages/ 全部清零

## 6. 验收

- 三页面无 #0F172A / #1E293B / #38BDF8 残留
- tabBar 配色符合 INV-1/INV-2
- 所有 neon glow 已删除
- CI PASS
