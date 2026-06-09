# R1 主题重构评审 — progress

> Reviewer: reviewer
> Date: 2026-06-01
> 关联：findings.md（评分与问题列表）

---

## 0. 流程时间线

| 步骤 | 时间 | 动作 |
|---|---|---|
| 0 | — | 接收 team-lead 派单 |
| 1 | 19:50 | 读 `frontend-dev/task-theme/findings.md`（5 节，含 grep 证据） |
| 2 | 19:51 | 读 `app.json` / `app.wxss` / 三页面 `*.{json,wxml,wxss,js}` |
| 3 | 19:52 | 读 `components/navigation-bar/*` |
| 4 | 19:53 | grep 色值残留 → 确认 T4/T5 1 处遗留 |
| 5 | 19:54 | grep `box-shadow` / `text-shadow` / `0 0 12rpx` → 0 处违规 |
| 6 | 19:54 | grep `font-family` → 14 处命中，逐条核对 INV-3 |
| 7 | 19:55 | ls `pages/index/` → 不存在 ✅ |
| 8 | 19:55 | ls `images/tab/*.png` → **4 文件大小一致 + mtime 17:36:48**——怀疑未重生成 |
| 9 | 19:56 | Node.js 解析 PNG IDAT → **确认 active 图标仍为 `#38BDF8`**，非 `#0EA5E9` |
| 10 | 19:58 | 写 `review-theme/findings.md` + 本 `progress.md` |
| 11 | 19:59 | 更新 reviewer 根 `findings.md` 索引 |
| 12 | 19:59 | SendMessage 给 frontend-dev + team-lead |

---

## 1. 验证细节

### 1.1 tabBar active 图标核查

观察到 `ls -la` 中 4 个 icon 文件大小**完全相同**（都是 111 字节），且 mtime 早于 T2 工作时段，怀疑未重生成。

通过 Node.js 直接读 PNG IDAT 解压后的 raw bytes（绕过 filter 处理的简单方法——前 5 字节都是 filter type = 0 / None + 4 字节 RGBA 重复）：

```
home.png            → 64 74 8b ff  (RGB 100, 116, 139, 255) = #64748B  ✅ inactive
home_active.png     → 38 bd f8 ff  (RGB 56, 189, 248, 255)  = #38BDF8  ❌ 旧 sky-400
about.png           → 64 74 8b ff  ✅
about_active.png    → 38 bd f8 ff  ❌ 旧 sky-400
```

确认 H-1 存在——frontend-dev 未真正执行 `gen_icons.py`，仅改了源码。

### 1.2 monospace 严格 vs 宽松

- 严格（按 INV-3 字面）：6 处违规
- 宽松（"uppercase short labels" 也算合规）：3 处违规
- 团队内部目前**没有对此达成明确共识**——这是 M-1 的根本原因

未在评审中下"必须改 monospace"的死命令，给 frontend-dev 留两条路：修订 INV-3 或挑 4 处降回 sans-serif。

---

## 2. 文件清单

写入：

- `D:\wechatprogram\.plans\nodeplay\reviewer\review-theme\findings.md`（评分 + 问题列表）
- `D:\wechatprogram\.plans\nodeplay\reviewer\review-theme\progress.md`（本文件）
- 更新 `D:\wechatprogram\.plans\nodeplay\reviewer\findings.md`（根索引）

读取（read-only）：

- `D:\wechatprogram\app.json`
- `D:\wechatprogram\app.wxss`
- `D:\wechatprogram\pages\home\home.{json,wxml,wxss,js}`
- `D:\wechatprogram\pages\sandbox\sandbox.{json,wxml,wxss,js}`
- `D:\wechatprogram\pages\about\about.{json,wxml,wxss,js}`
- `D:\wechatprogram\components\navigation-bar\*`
- `D:\wechatprogram\tools\gen_icons.py`
- `D:\wechatprogram\images\tab\*.png`（通过 Node.js 解析二进制）
- `D:\wechatprogram\.plans\nodeplay\frontend-dev\task-theme\findings.md`
- `D:\wechatprogram\.plans\nodeplay\docs\invariants.md`

未触碰（read-only 约束）：

- `D:\wechatprogram\` 任何项目代码
- `D:\wechatprogram\images\tab\*.png`（仅读取，未重生成）

---

## 3. SendMessage 计划

| 收件人 | 内容 | 触发 |
|---|---|---|
| frontend-dev | 评审结论 [BLOCK] + H-1 / H-2 修复步骤 + mtime 证据缺失 | 评审完成 |
| team-lead | 摘要（评分 + HIGH 问题 + "文档 vs 实际 drift" 风险观察） | 评审完成 |

---

## 4. 状态

- [x] 读 frontend-dev findings
- [x] 核查 7 项清单（色值 / 阴影 / monospace / tabBar / 组件 / pages/index 删除 / icons）
- [x] 写 review-theme/findings.md
- [x] 写 review-theme/progress.md
- [x] 更新根 findings.md 索引
- [x] SendMessage 给 frontend-dev（评审结论 [BLOCK] + 修复步骤）
- [x] SendMessage 给 team-lead（评审摘要）

---

## 5. 修复闭合（[BLOCK] → [OK]）

| 项 | 修复 | 验证 | 结论 |
|---|---|---|---|
| H-1 active 图标未重生成 | 跑 `/c/Users/35358/.local/bin/python3.14.exe D:\wechatprogram\tools\gen_icons.py` | team-lead 独立 Node.js 采样：home_active / about_active 中心 RGBA = (14, 165, 233, 255) = `#0EA5E9`；mtime 17:36→19:44 | ✅ |
| H-2 文档 vs 磁盘 drift | task-theme/findings.md §1 加 mtime/RGBA 证据 + 新增 §6 像素采样证据节 | system-reminder 确认文件已更新 | ✅ |
| M-1 monospace 6 处 | 接受为设计选择（findings.md §5 末留注：INV-3 暂缓修订） | 团队暂缓 | 接受 |

**R1 修复后结论**：[OK]（带 1 个 MEDIUM 接受 + 4 个 LOW 已记录）

**team-lead 接受理由**：
1. H-1 H-2 全部修复且带证据（mtime + 像素采样）
2. M-1 属设计选择，非 bug——不影响评审链可信度
3. 4 个 LOW 全部属遗留/优化项，可在 T3-T5 自然带过

**Guardrail 观察**：R1 首次出现"文档说做了 / 实际没做"drift 模式——按 reviewer 建议在 R2-R4 评审中**继续观察**。如累计 3 次（3-Strike 阈值），按 CLAUDE.md 协议追加 Known Pitfalls 条目。当前累计 1 次，未达阈值。
